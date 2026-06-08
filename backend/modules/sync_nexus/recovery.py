
from D_NEXORA_core.logger import logger
from D_NEXORA_core.db_connection import get_connection


def add_missing_to_queue(store_id, table, pk_list):
    conn = get_connection()
    cur = conn.cursor()

    for pk in pk_list:
        try:
            cur.execute("""
                INSERT INTO sync_retry_queue
                (store_id, table_name, pk_value, status, retry_count)
                VALUES (?, ?, ?, 'PENDING', 0)
            """, (store_id, table, pk))

            cur.execute("""
                INSERT INTO sync_retry_log
                (store_id, table_name, pk_value, retry_count, error_message)
                VALUES (?, ?, ?, ?, ?)
            """, (store_id, table, pk, 0, "MISSING"))

        except Exception as e:
            logger.error(f"Retry insert failed: {store_id}-{table}-{pk} | {e}")

    conn.commit()
    cur.close()
    conn.close()


def get_retry_batch(limit=50):
    conn = get_connection()
    cur = conn.cursor()

    rows = cur.execute("""
        SELECT TOP (?) store_id, table_name, pk_value
        FROM sync_retry_queue
        WHERE status='PENDING' 
        AND retry_count < 5 
        AND (next_attempt IS NULL OR next_attempt <= GETDATE())
        ORDER BY id
    """, (limit,)).fetchall()

    cur.close()
    conn.close()
    return rows


def mark_retry_done(store_id, table, pk):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        UPDATE sync_retry_queue
        SET status='DONE', last_attempt=GETDATE()
        WHERE store_id=? AND table_name=? AND pk_value=?
    """, (store_id, table, pk))

    cur.execute("""
        INSERT INTO sync_retry_log
        (store_id, table_name, pk_value, retry_count, error_message)
        VALUES (?, ?, ?, ?, ?)
    """, (store_id, table, pk, 0, "SUCCESS"))

    conn.commit()
    cur.close()
    conn.close()


def mark_retry_failed(store_id, table, pk, error):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        UPDATE sync_retry_queue
        SET 
            retry_count = retry_count + 1,
            next_attempt = DATEADD(SECOND,
                CASE retry_count
                    WHEN 0 THEN 0
                    WHEN 1 THEN 30
                    WHEN 2 THEN 120
                    WHEN 3 THEN 300
                    ELSE 900
                END,
                GETDATE()
            ),
            error_message=?,
            last_attempt=GETDATE()
        WHERE store_id=? AND table_name=? AND pk_value=?
    """, (error, store_id, table, pk))

    cur.execute("""
        INSERT INTO sync_retry_log
        (store_id, table_name, pk_value, retry_count, error_message)
        VALUES (?, ?, ?, ?, ?)
    """, (store_id, table, pk, 0, error))

    conn.commit()
    cur.close()
    conn.close()
