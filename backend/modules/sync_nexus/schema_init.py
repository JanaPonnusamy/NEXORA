
from D_NEXORA_core.db_connection import get_connection

def init_sync_schema():
    conn = get_connection()
    cur = conn.cursor()

    # sync_chunks
    cur.execute("""
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name='sync_chunks')
    CREATE TABLE sync_chunks (
        id BIGINT IDENTITY PRIMARY KEY,
        sync_id UNIQUEIDENTIFIER,
        store_id VARCHAR(50), table_name VARCHAR(100),
        chunk_no INT,
        total_chunks INT,
        status VARCHAR(20),
        received_at DATETIME DEFAULT GETDATE(),
        processed_at DATETIME
    )
    """)

    # unique index
    cur.execute("""
    IF NOT EXISTS (
        SELECT * FROM sys.indexes WHERE name='UX_sync_chunk'
    )
    CREATE UNIQUE INDEX UX_sync_chunk
    ON sync_chunks(sync_id, table_name, chunk_no)
    """)

    conn.commit()
    cur.close()
    conn.close()
