
# === PHASE8_PROD_ENGINE_START ===

from D_NEXORA_core.db_connection import get_connection

BATCH_SIZE = 500


def get_mappings(store_id, table_name):
    conn = get_connection()
    cur = conn.cursor()

    rows = cur.execute("""
        SELECT store_column, ho_column, is_pk
        FROM column_mapping
        WHERE store_id = ?
        AND table_name = ?
        AND is_active = 1
        ORDER BY id
    """, (store_id, table_name)).fetchall()

    cur.close()
    conn.close()

    return rows


def build_merge_query(mappings, table_name):
    ho_cols = [r[1] for r in mappings]
    pk_cols = [r[1] for r in mappings if r[2] == 1]

    if not pk_cols:
        raise Exception("No primary key defined in mapping")

    source_cols = ", ".join([f"? AS {c}" for c in ho_cols])
    on_clause = " AND ".join([f"target.{c} = source.{c}" for c in pk_cols])

    update_clause = ", ".join([f"{c} = source.{c}" for c in ho_cols])

    insert_cols = ", ".join(ho_cols)
    insert_vals = ", ".join([f"source.{c}" for c in ho_cols])

    merge_sql = f"""
    MERGE INTO {table_name} AS target
    USING (SELECT {source_cols}) AS source
    ON {on_clause}
    WHEN MATCHED THEN
        UPDATE SET {update_clause}
    WHEN NOT MATCHED THEN
        INSERT ({insert_cols})
        VALUES ({insert_vals});
    """

    return merge_sql


def log_failure(cur, store, table, error):
    cur.execute("""
        INSERT INTO sync_logs (store_code, message, status)
        VALUES (?, ?, 'FAILED')
    """, store, f"{table} -> {error}")


def run_prod_sync(store_id, table_name):
    mappings = get_mappings(store_id, table_name)

    if not mappings:
        return {"status": "no_mapping"}

    merge_sql = build_merge_query(mappings, table_name)

    conn = get_connection()
    cur = conn.cursor()

    # 🔥 LOAD SOURCE DATA
    store_cols = [r[0] for r in mappings]
    select_q = f"SELECT {', '.join(store_cols)} FROM {table_name}"

    rows = cur.execute(select_q).fetchall()

    success = 0
    failed = 0

    batch = []

    for row in rows:
        batch.append(tuple(row))

        if len(batch) >= BATCH_SIZE:
            s, f = process_batch(cur, merge_sql, batch, store_id, table_name)
            success += s
            failed += f
            batch = []

    # process remaining
    if batch:
        s, f = process_batch(cur, merge_sql, batch, store_id, table_name)
        success += s
        failed += f

    conn.commit()
    cur.close()
    conn.close()

    return {
        "status": "completed",
        "success": success,
        "failed": failed
    }


def process_batch(cur, merge_sql, batch, store, table):
    success = 0
    failed = 0

    for row in batch:
        try:
            cur.execute(merge_sql, row)
            success += 1
        except Exception as e:
            failed += 1
            log_failure(cur, store, table, str(e))

    return success, failed

# === PHASE8_PROD_ENGINE_END ===
