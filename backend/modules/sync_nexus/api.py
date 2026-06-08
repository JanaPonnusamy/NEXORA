from fastapi import APIRouter, Request,BackgroundTasks
from D_NEXORA_core.db_connection import get_connection
from D_NEXORA_core.hash_engine import normalize, generate_pk_hash, generate_row_hash
from fastapi import WebSocket
from modules.sync_nexus.ws_manager import connect, disconnect
import uuid
import gzip
import json
from datetime import datetime
from fastapi import FastAPI
import asyncio
from modules.sync_nexus.repository import (
    insert_sync_task,
    get_pending_task,
    mark_task_running,
    mark_task_completed
)

from modules.sync_nexus.service import process_chunk
from modules.sync_nexus.engine.dynamic_sync import run_dynamic_sync
from modules.sync_nexus.engine.prod_sync import run_prod_sync

from D_NEXORA_core.config_audit import ENABLE_AUDIT_LOG

# ✅ CORRECT WS IMPORT
from modules.sync_nexus.ws_manager import broadcast

router = APIRouter(prefix="/sync")
main_loop = None

def set_main_loop(loop):
    global main_loop
    main_loop = loop

@router.get("/debug/table-health")
def table_health(table: str, store_id: str):
    from modules.sync_nexus.debug.table_hash_debug import run_table_debug

    return run_table_debug(table, store_id)

@router.get("/store-status")
def get_store_status():
    conn = get_connection()
    cur = conn.cursor()

    rows = cur.execute("""
        SELECT 
            StoreName,
            connection_status,
            last_seen
        FROM Stores
        WHERE IsActive = 1
    """).fetchall()

    cur.close()
    conn.close()

    return [
        {
            "store_id": r[0],
            "online": (r[1] or "").lower() == "online",
            "last_seen": r[2]
        }
        for r in rows
    ]

# ================= STORE TREE =================
@router.get("/stores/tree")
def get_store_tree():
    conn = get_connection()
    cur = conn.cursor()

    rows = cur.execute("""
        SELECT
            ISNULL(d.Domainname, 'DEFAULT') as DomainName,
            s.StoreName,
            CASE 
                WHEN DATEDIFF(SECOND, s.last_seen, GETDATE()) < 30 THEN 'online'
                ELSE 'offline' 
            END as Status
        FROM Stores s
        LEFT JOIN pharmadomains d ON s.domain_id = d.domainid
        WHERE s.IsActive = 1
        ORDER BY DomainName, s.StoreName
    """).fetchall()

    result = {}
    
    for r in rows:
        domain = r[0] or "DEFAULT"

        if domain not in result:
            result[domain] = []

        result[domain].append({
            "store_id": r[1],
            "store_name": r[1],
            "status": r[2]
        })

    cur.close()
    conn.close()

    return [{"domain": d, "name": d, "stores": result[d]} for d in result]


# ================= HELPERS =================
def fetch_store_config(store_id):
    conn = get_connection()
    cur = conn.cursor()

    row = cur.execute("""
        SELECT ServerName, [Database], UserName, Password
        FROM Stores
        WHERE StoreName=?
    """, (store_id,)).fetchone()

    cur.close()
    conn.close()

    if not row:
        raise Exception(f"Store config not found: {store_id}")

    return {
        "server": row[0],
        "database": row[1],
        "user": row[2],
        "password": row[3]
    }


def attach_mapping(store_id, table):
    conn = get_connection()
    cur = conn.cursor()

    rows = cur.execute("""
        SELECT store_column, ho_column, is_pk, is_hash, ho_data_type, store_data_type, id
        FROM column_mapping
        WHERE store_id=? AND table_name=? AND is_active=1
        ORDER BY id
    """, (store_id, table)).fetchall()

    cur.close()
    conn.close()

    return [
        {
            "store_column": r[0],
            "ho_column": r[1],
            "is_pk": r[2],
            "is_hash": r[3],
            "ho_data_type": r[4],
            "store_data_type": r[5],
            "id": r[6]
        }
        for r in rows
    ]
@router.post("/start")
async def start_sync(payload: dict):
    try:
        stores = payload.get("stores", [])

        if not stores:
            return {"status": "ERROR", "message": "stores required"}

        sync_id = str(uuid.uuid4())
        tasks_created = 0

        print("🔥 START SYNC (MULTI TABLE MODE)")

        for s in stores:
            store_id = s.get("store_id")

            config = fetch_store_config(store_id)
            if not config:
                raise Exception(f"Store not found: {store_id}")

            conn = get_connection()
            cur = conn.cursor()

            tables = cur.execute("""
                SELECT DISTINCT table_name
                FROM column_mapping
                WHERE store_id=? AND is_active=1
            """, (store_id,)).fetchall()

            cur.close()
            conn.close()

            if not tables:
                print(f"❌ NO ACTIVE TABLES → {store_id}")
                continue

            for t in tables:
                table_name = t[0]

                mapping = attach_mapping(store_id, table_name)

                if not mapping:
                    print(f"⚠️ SKIP (no mapping) → {store_id} | {table_name}")
                    continue

                insert_sync_task(sync_id, store_id, table_name, "UPSERT", 1)

                print(f"✅ TASK CREATED → {store_id} | {table_name}")
                tasks_created += 1

        await broadcast("sync_started", {
            "sync_id": sync_id,
            "total": tasks_created
        })

        return {
            "sync_id": sync_id,
            "tasks_created": tasks_created,
            "status": "CREATED"
        }

    except Exception as e:
        print("❌ START SYNC ERROR:", str(e))
        return {"status": "ERROR", "message": str(e)}


# ================= STORE TASK =================
@router.get("/store-task")
def get_store_task(store_id: str):
    task = get_pending_task(store_id)

    if not task:
        return {}

    mark_task_running(
        task["sync_id"],
        store_id,
        task["table_name"]
    )

    table = task["table_name"]

    # 🔥 FETCH MAPPING (ENFORCE ORDER FROM DB)
    mapping = attach_mapping(store_id, table)

    # 🔥 PK VALIDATION
    pk_cols = [m["store_column"] for m in mapping if m["is_pk"] == 1]

    if not pk_cols:
        raise Exception(f"No PK defined for {table}")

    mapped_cols = [m["store_column"] for m in mapping]

    if not all(pk in mapped_cols for pk in pk_cols):
        raise Exception(f"PK missing in mapping for {table}")

    # 🔥 STORE CONFIG
    config = fetch_store_config(store_id)

    # 🔥 FETCH SYNCTABLE CONFIG
    conn = get_connection()
    cur = conn.cursor()

    row = cur.execute("""
        SELECT 
            SyncMode,
            WatermarkColumn,
            CustomWhere,
            WindowDays,
            WindowMonths
        FROM SyncTables
        WHERE TableName = ?
    """, (table,)).fetchone()

    cur.close()
    conn.close()

    sync_mode = row[0] if row else None
    watermark_column = row[1] if row else None
    custom_where = row[2] if row else None
    window_days = row[3] if row else None
    window_months = row[4] if row else None

    # 🔥 WATERMARK VALUE FROM TASK
    watermark_value = task.get("watermark")

    return {
        "sync_id": task["sync_id"],
        "store_id": store_id,
        "table": table,
        "mode": sync_mode or task.get("mode", "PRODUCTION"),
        "mapping": mapping,

        # 🔥 CRITICAL CONFIG
        "watermark": watermark_value,
        "watermark_column": watermark_column,
        "custom_where": custom_where,
        "window_days": window_days,
        "window_months": window_months,

        "server": config["server"],
        "database": config["database"],
        "user": config["user"],
        "password": config["password"]
    }
@router.get("/hash")
def get_hash(store_id: str, table: str):
    conn = get_connection()
    cur = conn.cursor()

    try:
        # ================= LOAD MAPPING =================
        mapping = cur.execute("""
            SELECT store_column, ho_column, is_pk, is_hash
            FROM column_mapping
            WHERE store_id=? AND table_name=? AND is_active=1
            ORDER BY id
        """, (store_id, table)).fetchall()

        pk_cols = [m[1] for m in mapping if m[2] == 1]
        hash_cols = [m[1] for m in mapping if m[3] == 1]

        all_cols = list(dict.fromkeys(pk_cols + hash_cols))

        # ================= FETCH NULL HASH ROWS =================
        rows = cur.execute(f"""
            SELECT {",".join(all_cols)}
            FROM {table}
            WHERE StoreName = ?
            AND (
                pk_hash IS NULL
                OR row_hash IS NULL
            )
        """, (store_id,)).fetchall()

        # ================= BULK AUTO HEAL =================
        if rows:

            col_names = [c[0] for c in cur.description]

            # TEMP TABLE
            cur.execute("""
                IF OBJECT_ID('tempdb..#hash_fix') IS NOT NULL
                    DROP TABLE #hash_fix
            """)

            pk_defs = ", ".join([f"{c} NVARCHAR(255)" for c in pk_cols])

            cur.execute(f"""
                CREATE TABLE #hash_fix (
                    {pk_defs},
                    pk_hash VARCHAR(32),
                    row_hash VARCHAR(64)
                )
            """)

            bulk = []

            for r in rows:
                row_dict = dict(zip(col_names, r))

                pk_hash = generate_pk_hash(row_dict, pk_cols, store_id)
                row_hash = generate_row_hash(row_dict, hash_cols)

                vals = [str(row_dict[c]) if row_dict[c] is not None else None for c in pk_cols]

                vals += [pk_hash, row_hash]

                bulk.append(tuple(vals))

            cur.fast_executemany = True

            placeholders = ",".join(["?"] * (len(pk_cols) + 2))

            cur.executemany(
                f"""
                INSERT INTO #hash_fix
                VALUES ({placeholders})
                """,
                bulk
            )

            join_clause = " AND ".join([
                f"""
                ISNULL(CAST(target.{c} AS NVARCHAR(255))  COLLATE DATABASE_DEFAULT,'')
                =
                ISNULL(source.{c}  COLLATE DATABASE_DEFAULT,'')
                """
                for c in pk_cols
            ])

            cur.execute(f"""
                UPDATE target
                SET
                    target.pk_hash = source.pk_hash,
                    target.row_hash = source.row_hash
                FROM {table} target
                INNER JOIN #hash_fix source
                    ON {join_clause}
                WHERE target.StoreName = ?
            """, (store_id,))

            conn.commit()

        # ================= FETCH HASHES =================
        rows = cur.execute(f"""
            SELECT pk_hash, row_hash
            FROM {table}
            WHERE StoreName = ?
        """, (store_id,)).fetchall()

        return {
            str(r[0]).lower(): str(r[1]).lower()
            for r in rows if r[0]
        }

    finally:
        cur.close()
        conn.close()

# ================= STATUS =================
@router.get("/status")
def get_status():
    conn = get_connection()
    cur = conn.cursor()

    rows = cur.execute("""
        SELECT store_id, table_name, status
        FROM sync_tasks
        ORDER BY created_at DESC
    """).fetchall()

    tasks = [{"store_id": r[0], "table": r[1], "status": r[2]} for r in rows]

    total = len(tasks)
    done = len([t for t in tasks if t["status"] == "COMPLETED"])
    running = len([t for t in tasks if t["status"] == "RUNNING"])
    failed = len([t for t in tasks if t["status"] == "FAILED"])

    progress = int((done / total) * 100) if total else 0

    conn.close()

    return {
        "summary": {
            "total": total,
            "done": done,
            "running": running,
            "failed": failed,
            "progress": progress
        },
        "tasks": tasks
    }

@router.post("/complete")
def complete_sync(payload: dict):

    conn = None
    cur = None

    try:
        conn = get_connection()
        cur = conn.cursor()

        # ================= PAYLOAD =================
        sync_id = payload.get("sync_id")
        store_id = payload.get("store_id")
        table = payload.get("table")

        updated = int(payload.get("updated", 0))
        inserted = int(payload.get("inserted", 0))
        chunks = int(payload.get("chunks", 0))

        # ================= UPDATE TASK =================
        cur.execute("""
            UPDATE sync_tasks
            SET status = 'DONE',
                completed_at = GETDATE()
            WHERE sync_id = ?
              AND store_id = ?
              AND table_name = ?
        """, (sync_id, store_id, table))

        conn.commit()

        # ================= WS LOG EVENT =================
        asyncio.run_coroutine_threadsafe(
            broadcast("sync_log", {

                "store_id": store_id,
                "table": table,

                "status": "COMPLETE",

                "updated": updated,
                "inserted": inserted,
                "chunks": chunks,

                "timestamp": datetime.now().strftime("%H:%M:%S.%f")[:-3],

                "source": "HO"

            }),
            main_loop
        )

        # ================= GLOBAL COMPLETE =================
        asyncio.run_coroutine_threadsafe(
            broadcast("sync_complete", {
                "store_id": store_id,
                "table": table
            }),
            main_loop
        )

        print(
            f"✅ COMPLETE → "
            f"{store_id} | {table} | "
            f"UPDATED:{updated} | "
            f"INSERTED:{inserted}"
        )

        return {
            "status": "DONE",
            "updated": updated,
            "inserted": inserted
        }

    except Exception as e:
        print("❌ COMPLETE ERROR:", str(e))

        return {
            "status": "ERROR",
            "message": str(e)
        }

    finally:
        if cur:
            cur.close()

        if conn:
            conn.close()

@router.post("/chunk")
async def receive_chunk(request: Request, bg: BackgroundTasks):
    try:
        # 🔹 STEP 1 — Read & decode (keep this minimal)
        body = await request.body()
        payload = json.loads(gzip.decompress(body).decode())

        store_id = payload.get("store_id")
        chunk_no = payload.get("chunk_no")
        total = payload.get("total_chunks")

        # 🔹 STEP 2 — Basic validation (fail fast, no processing yet)
        if not store_id or chunk_no is None:
            return {"status": "ERROR", "message": "Invalid payload"}
        
        await broadcast("chunk_log", {
            "store_id": store_id,
            "chunk_no": chunk_no,
            "total_chunks": total,
            "message": f"Chunk {chunk_no}/{total} received",
            "source": "HO"
        })

        # 🔹 STEP 3 — Hand off to background (NON-BLOCKING)
        bg.add_task(process_chunk_safe, payload)

        # 🔹 STEP 4 — Immediate ACK (DO NOT WAIT FOR DB)
        return {
            "status": "ACCEPTED",
            "store": store_id,
            "chunk": chunk_no,
            "total": total
        }

    except Exception as e:
        print("❌ CHUNK RECEIVE ERROR:", str(e))
        return {"status": "ERROR", "message": str(e)}
    

@router.post("/log")
async def receive_log(payload: dict):

    event_type = payload.get("type", "sync_log")

    payload["source"] = "SA"

    await broadcast(event_type, payload)

    return {"status": "OK"}



def process_chunk_safe(payload):
    try:
        result = process_chunk(payload)

        if not result or result.get("status") not in ["SUCCESS", "OK", "ACK"]:
            raise Exception(f"PROCESS FAILED → {result}")

        store_id = payload["store_id"]
        table = payload["table"]
        chunk_no = payload["chunk_no"]
        total = payload["total_chunks"]

        print(f"🔥 WS OUT → {store_id} | {table} | {chunk_no}/{total}")

        global main_loop

        if main_loop is None:
            print("❌ EVENT LOOP NOT INITIALIZED")
            return

        # ================= CHUNK LOG =================
        future = asyncio.run_coroutine_threadsafe(
            broadcast("chunk_log", {

                "store_id": store_id,
                "table": table,

                "status": "RUNNING",

                "chunk_no": chunk_no,
                "total_chunks": total,

                "rows": len(payload.get("rows", [])),

                "timestamp": datetime.now().strftime("%H:%M:%S.%f")[:-3],

                "source": "HO"

            }),
            main_loop
        )

        # ================= HASH / ENGINE =================
        asyncio.run_coroutine_threadsafe(
            broadcast("hash_log", {
                "store_id": store_id,
                "table": table,

                "status": "HASH",

                "chunk_no": chunk_no,

                "timestamp": datetime.now().strftime("%H:%M:%S.%f")[:-3],

                "source": "HO"
            }),
            main_loop
        )

        # optional WS error catch
        try:
            future.result(timeout=1)
        except Exception as ws_err:
            print("⚠️ WS ERROR:", ws_err)

        # ================= COMPLETION =================
        if chunk_no == total and total > 0:
            mark_task_completed(
                payload["sync_id"],
                store_id,
                table
            )

            print(f"✅ SYNC COMPLETE → {store_id} | {table}")

    except Exception as e:
        print("❌ BACKGROUND PROCESS ERROR:", str(e))


# ================= OPTIONAL =================
@router.post("/run")
def run_sync(payload: dict):
    return run_dynamic_sync(payload.get("store_id"), payload.get("table"))


@router.post("/run-prod")
def run_prod(payload: dict):
    return run_prod_sync(payload.get("store_id"), payload.get("table"))


@router.post("/audit-toggle")
def toggle_audit(payload: dict):
    global ENABLE_AUDIT_LOG
    ENABLE_AUDIT_LOG = payload.get("enabled", True)
    return {"status": "OK", "enabled": ENABLE_AUDIT_LOG}


@router.get("/domains")
def get_domains():
    return get_store_tree()

