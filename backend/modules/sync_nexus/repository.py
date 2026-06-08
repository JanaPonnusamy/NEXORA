from D_NEXORA_core.db_connection import get_connection


# ============================
# SAFE DB EXECUTOR
# ============================
def execute_query(query, params=None, fetch=False):
    conn = None
    cur = None

    try:
        conn = get_connection()
        cur = conn.cursor()

        cur.execute(query, params or [])

        if fetch:
            columns = [c[0] for c in cur.description]
            rows = cur.fetchall()
            return [dict(zip(columns, r)) for r in rows]

        conn.commit()
        return True

    except Exception as e:
        if conn:
            conn.rollback()
        raise e  # 🔥 never swallow

    finally:
        if cur:
            cur.close()
        if conn:
            conn.close()


# ============================
# INSERT TASK
# ============================
def insert_sync_task(sync_id, store_id, table, mode, priority):
    conn = get_connection()
    cur = conn.cursor()

    try:
        cur.execute("""
            INSERT INTO sync_tasks (
                sync_id,
                store_id,
                table_name,
                mode,
                status,
                priority,
                created_at,
                sync_start_time,
                completed_at
            )
            VALUES (?, ?, ?, ?, ?, ?, GETDATE(), NULL, NULL)
        """, (
            sync_id,
            store_id,
            table,
            mode,
            "PENDING",
            priority
        ))

        conn.commit()

        # snapshot init (silent)
        cur.execute("""
        IF NOT EXISTS (
            SELECT 1 FROM sync_snapshot_status
            WHERE sync_id=? AND store_id=? AND table_name=?
        )
        INSERT INTO sync_snapshot_status (sync_id, store_id, table_name, is_complete)
        VALUES (?, ?, ?, 0)
        """, (sync_id, store_id, table, sync_id, store_id, table))

        conn.commit()

    finally:
        cur.close()
        conn.close()


# ============================
# TASK FETCH
# ============================
def get_pending_task(store_id):
    rows = execute_query("""
        SELECT TOP 1 *
        FROM sync_tasks
        WHERE store_id=? 
        AND status='PENDING'
        ORDER BY created_at
    """, (store_id,), fetch=True)

    if not rows:
        return None

    return rows[0]


# ============================
# ACTIVE TABLES
# ============================
def get_active_tables(store_id):
    rows = execute_query("""
        SELECT DISTINCT table_name
        FROM column_mapping
        WHERE store_id=? AND is_active=1
    """, (store_id,), fetch=True)

    return [r["table_name"] for r in rows]


# ============================
# MARK RUNNING
# ============================
def mark_task_running(sync_id, store_id, table):
    execute_query("""
        UPDATE sync_tasks
        SET status='RUNNING', sync_start_time=GETDATE()
        WHERE sync_id=? AND store_id=? AND table_name=?
    """, (sync_id, store_id, table))


# ============================
# MARK COMPLETED
# ============================
def mark_task_completed(sync_id, store_id, table):
    execute_query("""
        UPDATE sync_tasks
        SET status='DONE',
            completed_at=GETDATE()
        WHERE sync_id=? AND store_id=? AND table_name=?
    """, (sync_id, store_id, table))


# ============================
# DUPLICATE CHECK
# ============================
def is_duplicate_chunk(sync_id, store_id, table, chunk_no):
    rows = execute_query("""
        SELECT 1
        FROM sync_chunks
        WHERE sync_id=? 
        AND store_id=? 
        AND table_name=? 
        AND chunk_no=? 
        AND status='PROCESSED'
    """, (sync_id, store_id, table, chunk_no), fetch=True)

    return len(rows) > 0


# ============================
# INSERT CHUNK
# ============================
def insert_chunk(sync_id, store_id, table, chunk_no, total_chunks):
    exists = execute_query("""
        SELECT 1
        FROM sync_chunks
        WHERE sync_id=? AND store_id=? AND table_name=? AND chunk_no=?
    """, (sync_id, store_id, table, chunk_no), fetch=True)

    if exists:
        return

    execute_query("""
        INSERT INTO sync_chunks
        (sync_id, store_id, table_name, chunk_no, total_chunks, status)
        VALUES (?, ?, ?, ?, ?, 'RECEIVED')
    """, (sync_id, store_id, table, chunk_no, total_chunks))


# ============================
# UPDATE CHUNK STATUS
# ============================
def update_chunk_status(sync_id, store_id, table, chunk_no, status):
    execute_query("""
        UPDATE sync_chunks
        SET status=?, processed_at=GETDATE()
        WHERE sync_id=? AND store_id=? AND table_name=? AND chunk_no=?
    """, (status, sync_id, store_id, table, chunk_no))