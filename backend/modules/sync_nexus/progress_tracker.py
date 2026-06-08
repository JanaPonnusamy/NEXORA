from D_NEXORA_core.db_connection import get_connection

def update_task_status(sync_id, store_id, table):
    conn = get_connection()
    cur = conn.cursor()

    # total chunks expected
    total = cur.execute("""
        SELECT MAX(total_chunks)
        FROM sync_chunks
        WHERE sync_id=? AND store_id=? AND table_name=?
    """, (sync_id, store_id, table)).fetchone()[0]

    if not total:
        conn.close()
        return

    # processed chunks
    processed = cur.execute("""
        SELECT COUNT(*)
        FROM sync_chunks
        WHERE sync_id=? AND store_id=? AND table_name=?
        AND status='PROCESSED'
    """, (sync_id, store_id, table)).fetchone()[0]

    # if all chunks done → mark task DONE
    if processed >= total:
        cur.execute("""
            UPDATE sync_tasks
            SET status='DONE'
            WHERE sync_id=? AND store_id=? AND table_name=?
        """, (sync_id, store_id, table))

    conn.commit()
    conn.close()