import time
import math
import requests
from datetime import datetime
import traceback

from store_agent.config import HO_URL, POLL_INTERVAL, STORE_ID
from store_agent.db import connect_db
from store_agent.fetcher import fetch_data
from store_agent.chunk_sender import send_chunks

from core.hash_engine import normalize, generate_pk_hash, generate_row_hash


# ================= LOGGER =================
def log(level, msg):
    print(f"[{level}] [{STORE_ID}] {msg}")

def push_log(log_type, payload):
    try:
        requests.post(
            f"{HO_URL}/sync/log",
            json={
                "type": log_type,
                "timestamp": datetime.now().strftime("%H:%M:%S.%f")[:-3],
                **payload
            },
            timeout=5
        )
    except:
        pass


# ================= SERIALIZE =================
def serialize_row(data):
    out = {}
    for k, v in data.items():
        if isinstance(v, datetime):
            out[k] = v.strftime("%Y-%m-%d %H:%M:%S")
        else:
            out[k] = v
    return out


# ================= ACK =================
def send_ack(sync_id, status, table):
    try:
        requests.post(
            f"{HO_URL}/sync/ack",
            json={
                "sync_id": sync_id,
                "store_id": STORE_ID,
                "table": table,
                "status": status
            },
            timeout=10
        )
    except Exception as e:
        log("WARN", f"ACK FAILED → {table} → {e}")


# ================= MAIN =================
def poll():
    log("INFO", "SYNC ENGINE STARTED")

    while True:
        conn = None

        try:
            # ================= FETCH TASK =================
            res = requests.get(
                f"{HO_URL}/sync/store-task",
                params={"store_id": STORE_ID},
                timeout=15
            )

            if res.status_code != 200:
                log("WARN", f"TASK FETCH FAILED → {res.status_code}")
                time.sleep(POLL_INTERVAL)
                continue

            task = res.json()

            if not task:
                time.sleep(POLL_INTERVAL)
                continue

            sync_id = task["sync_id"]
            store_id = task["store_id"]
            table = task["table"]
            mode = task.get("mode", "PRODUCTION")

            log("INFO", f"PROCESSING → {table}")
            push_log("sync_log", {
                "store_id": store_id,
                "table": table,
                "status": "RUNNING",
                "stage": "PROCESSING"
            })
            # ================= CONNECT =================
            cfg = {
                "server": task["server"],
                "user": task["user"],
                "password": task["password"],
                "database": task["database"]
            }

            conn = connect_db(cfg)
            mapping = task["mapping"]

          # ================= BUILD COLUMNS =================

            # Fetch columns (active only)
            fetch_columns = [
                m["store_column"]
                for m in mapping
                if m.get("is_active", 1) == 1
            ]

            # PK columns (ordered)
            pk_columns = [
                m["store_column"]
                for m in sorted(mapping, key=lambda x: x.get("id", 0))
                if m["is_pk"] == 1
            ]

            if not pk_columns:
                raise Exception(f"No PK defined → {table}")

            # 🔥 HASH COLUMNS — FULL ROW (CRITICAL FIX)
            hash_columns = fetch_columns.copy()

            # ================= FETCH DATA =================
            rows = fetch_data(
                conn,
                table,
                fetch_columns,
                store_id,
                watermark=task.get("watermark"),
                watermark_column=task.get("watermark_column"),
                custom_where=task.get("custom_where"),
                window_days=task.get("window_days"),
                window_months=task.get("window_months")
            )

            total_rows = len(rows)

            if not rows:
                log("INFO", f"{table} → NO DATA")
                send_ack(sync_id, "NO_DATA", table)
                continue

            # ================= CLEAN + HASH =================
            cleaned_rows = []

            for row in rows:
                row_dict = {}

                for col in fetch_columns:
                    val = normalize(row.get(col))
                    row_dict[col] = val

                # PK validation
                if any(row_dict.get(pk) in [None, ""] for pk in pk_columns):
                    log("WARN", f"DROPPED ROW (PK MISSING) → {row_dict}")
                    continue

                pk_hash = generate_pk_hash(row_dict, pk_columns, store_id)
                row_hash = generate_row_hash(row_dict, hash_columns)

                cleaned_rows.append({
                    "pk_hash": pk_hash,
                    "data": row_dict,
                    "row_hash": row_hash
                })

            log("INFO", f"{table} CLEANED → {len(cleaned_rows)}/{total_rows}")

            if not cleaned_rows:
                send_ack(sync_id, "NO_VALID_ROWS", table)
                continue

            # ================= FETCH HO HASH =================
            try:
                hash_res = requests.get(
                    f"{HO_URL}/sync/hash",
                    params={"store_id": store_id, "table": table},
                    timeout=300
                )

            except requests.exceptions.ReadTimeout:
                print(f"[ERROR] [{store_id}] HASH TIMEOUT → {table}")
                continue

            except Exception as e:
                print(f"[ERROR] [{store_id}] HASH FETCH FAILED → {table} → {e}")
                continue

            existing_hashes = hash_res.json() if hash_res.status_code == 200 else {}

            existing_hashes = {
                str(k).lower(): str(v).lower()
                for k, v in existing_hashes.items()
            }

            # ================= DIFF =================
            changed_rows = []

            for row in cleaned_rows:
                pk = row["pk_hash"]
                new_hash = row["row_hash"]
                old_hash = existing_hashes.get(pk)

                if not old_hash:
                    row["status"] = "NEW"
                    changed_rows.append(row)
                elif old_hash != new_hash:
                    row["status"] = "UPDATED"
                    changed_rows.append(row)

            diff_count = len(changed_rows)
            log("INFO", f"{table} DIFF → {diff_count}")
            push_log("sync_log", {
                "store_id": store_id,
                "table": table,
                "status": "DIFF",
                "diff": diff_count,
                "rows": total_rows
            })

            if not changed_rows:
                send_ack(sync_id, "NO_CHANGE", table)
                continue

            # ================= PREPARE =================
            final_rows = [
                {
                    "pk_hash": r["pk_hash"],
                    "data": serialize_row(r["data"]),
                    "row_hash": r["row_hash"],
                    "status": r["status"]
                }
                for r in changed_rows
            ]

            # ================= SEND =================
            success = send_chunks(
                task_id=sync_id,
                table=table,
                rows=final_rows,
                store_id=store_id,
                mode=mode
            )

            total_chunks = math.ceil(diff_count / 2000)

            if success:
                try:
                    requests.post(
                        f"{HO_URL}/sync/complete",
                        json={
                            "sync_id": sync_id,
                            "store_id": store_id,
                            "table": table,

                            "updated": diff_count,
                            "inserted": 0,
                            "chunks": total_chunks
                        },
                        timeout=10
                    )
                except Exception as e:
                    print("COMPLETE API FAIL", e)
                log("INFO", f"{table} SYNCED → {diff_count} rows ({total_chunks} chunks)")

                push_log("sync_log", {
                    "store_id": store_id,
                    "table": table,
                    "status": "COMPLETE",
                    "updated": diff_count,
                    "chunks": total_chunks
                })

            else:
                send_ack(sync_id, "FAILED", table)
                log("ERROR", f"{table} SYNC FAILED")

        except Exception as e:
            log("ERROR", f"CRASH → {str(e)}")
            traceback.print_exc()

        finally:
            if conn:
                conn.close()

        time.sleep(POLL_INTERVAL)