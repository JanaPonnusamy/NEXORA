import gzip
import json
import time
import requests
import traceback
from datetime import datetime

from store_agent.audit_logger import write_csv, now
from store_agent.config_audit import SA_LOG_PATH
from store_agent.config import CHUNK_SIZE

HO_URL = "http://127.0.0.1:8000/sync/chunk"
MAX_RETRY = 3
RETRY_DELAY = 2


# ================= LOGGER =================
def log(level, msg):
    print(f"[{level}] [{datetime.now().strftime('%H:%M:%S')}] {msg}")


# ================= SEND WITH RETRY =================
def post_with_retry(payload_bytes, headers, chunk_no):
    for attempt in range(1, MAX_RETRY + 1):
        try:
            res = requests.post(
                HO_URL,
                data=payload_bytes,
                headers=headers,
                timeout=60
            )

            if res.status_code != 200:
                log("WARN", f"Chunk {chunk_no} → HTTP {res.status_code}")
            else:
                try:
                    data = res.json()
                    status = str(data.get("status", "")).upper()

                    if status in ["OK", "SUCCESS", "ACCEPTED"]:
                        return True
                    else:
                        log("WARN", f"Chunk {chunk_no} → REJECTED {data}")
                except:
                    return True

        except Exception as e:
            log("ERROR", f"Chunk {chunk_no} → NETWORK ERROR → {e}")

        if attempt < MAX_RETRY:
            time.sleep(RETRY_DELAY)

    return False


# ================= REMOVE DUPLICATES =================
def dedupe_rows(rows):
    seen = set()
    clean = []

    for r in rows:
        key = r["pk_hash"]

        if key in seen:
            continue

        seen.add(key)
        clean.append(r)

    return clean


# ================= DEBUG CSV =================
def dump_diff_debug(table, rows):
    try:
        write_csv(
            SA_LOG_PATH,
            f"{table}_diff_debug.csv",
            ["time", "pk_hash", "row_hash", "status"],
            [[
                now(),
                r["pk_hash"],
                r["row_hash"],
                r.get("status", "")
            ] for r in rows]
        )
    except Exception as e:
        log("WARN", f"{table} → DEBUG CSV FAIL → {e}")


# ================= MAIN =================
def send_chunks(task_id, table, rows, store_id, mode):

    if not rows:
        return True

    # 🔥 STEP 1: DEDUPE (CRITICAL)
    rows = dedupe_rows(rows)

    # 🔥 STEP 2: DEBUG DUMP (FULL VISIBILITY)
    dump_diff_debug(table, rows)

    total_chunks = (len(rows) + CHUNK_SIZE - 1) // CHUNK_SIZE

    log("INFO", f"{table} → START SEND | Rows:{len(rows)} | Chunks:{total_chunks}")

    for i in range(0, len(rows), CHUNK_SIZE):

        chunk_start_time = time.time()

        chunk = rows[i:i + CHUNK_SIZE]
        chunk_no = (i // CHUNK_SIZE) + 1

        payload = {
            "sync_id": task_id,
            "store_id": store_id,
            "table": table,
            "mode": mode,
            "chunk_no": chunk_no,
            "total_chunks": total_chunks,
            "rows": chunk
        }

        # ================= SERIALIZE =================
        try:
            raw_bytes = json.dumps(payload).encode("utf-8")
        except Exception as e:
            log("ERROR", f"{table} → JSON FAIL → Chunk {chunk_no} → {e}")
            traceback.print_exc()
            return False

        raw_mb = len(raw_bytes) / (1024 * 1024)

        # ================= COMPRESS =================
        try:
            gzip_start = time.time()
            compressed = gzip.compress(raw_bytes)
            gzip_time = time.time() - gzip_start
        except Exception as e:
            log("ERROR", f"{table} → GZIP FAIL → Chunk {chunk_no} → {e}")
            return False

        gzip_mb = len(compressed) / (1024 * 1024)

        # ================= NETWORK =================
        network_start = time.time()

        success = post_with_retry(
            compressed,
            headers={
                "Content-Encoding": "gzip",
                "Content-Type": "application/json"
            },
            chunk_no=chunk_no
        )

        network_time = time.time() - network_start
        total_time = time.time() - chunk_start_time

        status = "SENT" if success else "FAILED"

        # ================= LIGHT LOG ONLY =================
        log(
            "INFO",
            f"{table} → Chunk {chunk_no}/{total_chunks} | "
            f"Rows:{len(chunk)} | "
            f"{status}"
        )
        try:
            requests.post(
                "http://127.0.0.1:8000/sync/log",
                json={
                    "type": "chunk_log",
                    "store_id": store_id,
                    "table": table,
                    "chunk_no": chunk_no,
                    "total_chunks": total_chunks,
                    "status": "SENT",
                    "chunk_no": chunk_no,
                    "total_chunks": total_chunks,
                    "rows": len(chunk)
                },
                timeout=5
            )
        except:
            pass
        # ================= STOP ON FAILURE =================
        if not success:
            log("ERROR", f"{table} → STOPPED at chunk {chunk_no}")
            return False

    log("INFO", f"{table} → ALL CHUNKS SENT")
    return True