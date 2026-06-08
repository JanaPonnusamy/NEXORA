
def update_watermark(conn, table, new_value):
    cur = conn.cursor()
    cur.execute("""
        UPDATE sync_watermark
        SET last_value = ?
        WHERE table_name = ?
    """, (new_value, table))
    conn.commit()
