
# === PHASE7_DYNAMIC_ENGINE_START ===

from D_NEXORA_core.db_connection import get_connection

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


def build_queries(mappings, table_name):
    store_cols = [r[0] for r in mappings]
    ho_cols = [r[1] for r in mappings]

    select_query = f"SELECT {', '.join(store_cols)} FROM {table_name}"

    insert_query = f"""
        INSERT INTO {table_name} ({', '.join(ho_cols)})
        VALUES ({', '.join(['?' for _ in ho_cols])})
    """

    return select_query, insert_query


def run_dynamic_sync(store_id, table_name):
    mappings = get_mappings(store_id, table_name)

    if not mappings:
        return {"status": "no_mapping"}

    select_q, insert_q = build_queries(mappings, table_name)

    conn = get_connection()
    cur = conn.cursor()

    rows = cur.execute(select_q).fetchall()

    inserted = 0

    for row in rows:
        try:
            cur.execute(insert_q, tuple(row))
            inserted += 1
        except Exception:
            continue

    conn.commit()
    cur.close()
    conn.close()

    return {
        "status": "success",
        "rows": inserted
    }

# === PHASE7_DYNAMIC_ENGINE_END ===
