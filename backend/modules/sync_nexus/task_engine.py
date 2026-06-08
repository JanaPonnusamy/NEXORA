
from D_NEXORA_core.db_connection import get_connection

def create_task(store_id, table, watermark):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        INSERT INTO sync_tasks (store_id, table_name, status, watermark)
        VALUES (?, ?, 'PENDING', ?)
    """, (store_id, table, watermark))

    conn.commit()
    conn.close()
