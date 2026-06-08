import time
import logging
from datetime import datetime, date
from decimal import Decimal
import csv
import os

from D_NEXORA_core.db_connection import get_connection
from modules.sync_nexus.repository import insert_chunk, update_chunk_status
from modules.sync_nexus.ws_manager import broadcast_sync
logging.getLogger("uvicorn.access").disabled = True

SYNC_TRACKER = {}

# ================= CSV  =================
def write_debug_csv(table, rows, tag):
    os.makedirs("debug", exist_ok=True)
    path = f"debug/{table}_{tag}.csv"

    if not rows:
        return

    keys = rows[0].keys()

    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=keys)
        writer.writeheader()
        writer.writerows(rows)
# ================= NORMALIZE =================
def normalize(val):
    if val is None:
        return None

    if isinstance(val, (datetime, date)):
        if val.year == 1900:
            return None
        return val.strftime("%Y-%m-%d %H:%M:%S")

    if isinstance(val, str):
        v = val.strip()
        if v == "" or v.lower() in ["null", "none"]:
            return None
        return v

    if isinstance(val, bool):
        return 1 if val else 0

    if isinstance(val, Decimal):
        return float(val)

    return val


# ================= SAFE CAST =================
def safe_cast(val, dtype):
    if val is None:
        return None

    try:
        dt = (dtype or "").lower()

        if dt == "int":
            return int(float(val))

        if dt in ["float", "decimal"]:
            return float(val)

        if dt in ["bit", "bool"]:
            return 1 if str(val).lower() in ["1", "true"] else 0

        return val

    except:
        return None


# ================= TYPE CHECK =================
def is_string_type(dtype):
    if not dtype:
        return False
    d = dtype.lower()
    return any(x in d for x in ["char", "text", "nchar", "nvarchar", "varchar"])

def build_pk_join(mapping):
    joins = []

    for m in mapping:
        col = m[1]      # ho_column
        dtype = m[3]
        is_pk = m[2]

        if not is_pk:
            continue

        # 🔥 STRING TYPE → FORCE COLLATION
        if dtype and any(x in dtype.lower() for x in ["char", "text", "varchar", "nvarchar"]):
            joins.append(
                f"ISNULL(target.{col},'') COLLATE DATABASE_DEFAULT = "
                f"ISNULL(source.{col},'') COLLATE DATABASE_DEFAULT"
            )
        else:
            joins.append(
                f"ISNULL(target.{col},0) = ISNULL(source.{col},0)"
            )

    # 🔥 ALWAYS ADD STORENAME (STRING)
    joins.append(
        "target.StoreName COLLATE DATABASE_DEFAULT = source.StoreName COLLATE DATABASE_DEFAULT"
    )

    return " AND ".join(joins)


# ================= MAIN =================
def process_transaction(payload):
    store_id = payload["store_id"].strip().upper()
    table = payload["table"]
    rows = payload["rows"]
    chunk_no = payload.get("chunk_no", 0)
    total_chunks = payload.get("total_chunks", 0)

    print(f"🔥 PROCESS → {table} | Chunk {chunk_no}")

    conn = get_connection()
    cur = conn.cursor()

    key = (store_id, table)

    if chunk_no == 1:
        SYNC_TRACKER[key] = {"start": time.time(), "insert": 0, "update": 0}

    # ================= LOAD MAPPING =================
    mapping = cur.execute("""
        SELECT store_column, ho_column, is_pk, ho_data_type
        FROM column_mapping
        WHERE store_id=? AND table_name=? AND is_active=1
        ORDER BY id
    """, (store_id, table)).fetchall()

    ho_cols = [m[1] for m in mapping]

    # ================= TEMP TABLE =================
    cur.execute(f"""
        IF OBJECT_ID('tempdb..#temp_sync') IS NOT NULL DROP TABLE #temp_sync;

        SELECT TOP 0 {",".join(ho_cols)}
        INTO #temp_sync
        FROM {table};

        ALTER TABLE #temp_sync
        ADD StoreName NVARCHAR(50) COLLATE DATABASE_DEFAULT,
            pk_hash VARCHAR(32) COLLATE DATABASE_DEFAULT,
            row_hash VARCHAR(64) COLLATE DATABASE_DEFAULT;
    """)

    insert_cols = ho_cols + ["StoreName", "pk_hash", "row_hash"]

    # ================= BULK BUILD =================
    bulk = []
    seen = set()

    for r in rows:
        data = r["data"]

        vals = []
        pk_key = []

        for m in mapping:
            val = normalize(data.get(m[0]))
            val = safe_cast(val, m[3])
            vals.append(val)

            if m[2] == 1:
                pk_key.append(str(val))

        if tuple(pk_key) in seen:
            continue
        seen.add(tuple(pk_key))

        vals += [store_id, r["pk_hash"], r["row_hash"]]
        bulk.append(tuple(vals))

    if not bulk:
        return {"status": "SUCCESS"}

    cur.fast_executemany = True
    cur.executemany(
        f"INSERT INTO #temp_sync ({','.join(insert_cols)}) VALUES ({','.join(['?']*len(insert_cols))})",
        bulk
    )

    # ================= MERGE =================
    cur.execute("IF OBJECT_ID('tempdb..#merge_log') IS NOT NULL DROP TABLE #merge_log")
    cur.execute("CREATE TABLE #merge_log(action VARCHAR(10))")

    update_cols = [c for c in ho_cols if c.lower() != "syncdatetime"]

    update_clause = ", ".join([f"target.{c}=source.{c}" for c in update_cols])
    debug_rows = [
        {
            "pk_hash": r["pk_hash"],
            "row_hash": r["row_hash"],
            **r["data"]
        }
        for r in rows
    ]

    write_debug_csv(table, debug_rows, "incoming")


    pk_cols = [m[1] for m in mapping if m[2] == 1]

    pk_join = build_pk_join(mapping)


    merge_sql = f"""
    MERGE {table} AS target
    USING #temp_sync AS source
    ON {pk_join}

    WHEN MATCHED AND 
        ISNULL(target.row_hash,'') COLLATE DATABASE_DEFAULT 
        <> 
        ISNULL(source.row_hash,'') COLLATE DATABASE_DEFAULT
    THEN
        UPDATE SET
            {update_clause},
            target.row_hash = source.row_hash,
            target.pk_hash = source.pk_hash,
            target.SyncDateTime = GETDATE()

    WHEN NOT MATCHED THEN
        INSERT ({",".join(ho_cols)}, StoreName, pk_hash, row_hash, SyncDateTime)
        VALUES ({",".join([f"source.{c}" for c in ho_cols])},
                source.StoreName,
                source.pk_hash,
                source.row_hash,
                GETDATE())

    OUTPUT $action INTO #merge_log;
    """

    cur.execute(merge_sql)

    stats = cur.execute("SELECT action, COUNT(*) FROM #merge_log GROUP BY action").fetchall()

    for action, count in stats:
        if action == "INSERT":
            SYNC_TRACKER[key]["insert"] += count
        elif action == "UPDATE":
            SYNC_TRACKER[key]["update"] += count

    conn.commit()

    # ================= VERIFY =================
    check = cur.execute(f"""
        SELECT COUNT(*)
        FROM {table}
        WHERE StoreName=? 
        AND SyncDateTime >= DATEADD(SECOND, -10, GETDATE())
    """, (store_id,)).fetchone()

    print(f"🧪 VERIFY → {check[0]} rows updated")

    cur.close()
    conn.close()

    return {"status": "SUCCESS"}

# ================= ENTRY =================
def process_master(payload):
    try:
        return process_transaction(payload)
    except Exception as e:
        print("❌ PROCESSOR CRASH:", str(e))
        raise