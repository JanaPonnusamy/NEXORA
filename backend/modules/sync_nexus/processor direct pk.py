
# AUTO FIXED PROCESSOR (HASH BASED)

def process_transaction(payload):
    conn = get_connection()
    cur = conn.cursor()

    table = payload["table"]
    rows = payload["rows"]
    store_id = payload["store_id"]

    temp_table = "#temp_sync"

    cur.execute(f'''
    IF OBJECT_ID('tempdb..{temp_table}') IS NOT NULL DROP TABLE {temp_table};

    CREATE TABLE {temp_table} (
        pk_hash VARCHAR(32) COLLATE DATABASE_DEFAULT,
        row_hash VARCHAR(64) COLLATE DATABASE_DEFAULT,
        data NVARCHAR(MAX)
    )
    ''')

    for r in rows:
        cur.execute(
            f"INSERT INTO {temp_table} VALUES (?,?,?)",
            r["pk_hash"], r["row_hash"], str(r["data"])
        )

    merge_sql = f'''
    MERGE {table} AS target
    USING {temp_table} AS source
    ON target.pk_hash COLLATE DATABASE_DEFAULT =
       source.pk_hash COLLATE DATABASE_DEFAULT

    WHEN MATCHED AND 
        ISNULL(target.row_hash,'') COLLATE DATABASE_DEFAULT <>
        ISNULL(source.row_hash,'') COLLATE DATABASE_DEFAULT
    THEN UPDATE SET
        target.row_hash = source.row_hash

    WHEN NOT MATCHED THEN
        INSERT (pk_hash, row_hash)
        VALUES (source.pk_hash, source.row_hash);
    '''

    cur.execute(merge_sql)
    conn.commit()
