from D_NEXORA_core.db_connection import get_connection
from .processor import get_mapping
from .recovery import add_missing_to_queue


def reconcile(payload):

    store_id = payload["store_id"]
    table = payload["table"]
    store_pks = set(payload["pk_list"])

    conn = get_connection()
    cur = conn.cursor()

    # get PK column
    mapping = get_mapping(store_id, table)
    pk_cols = [m.ho_column for m in mapping if m.is_pk == 1]

    if not pk_cols:
        return {"error": "No PK defined in mapping"}

    pk_col = pk_cols[0]

    # fetch HO data
    rows = cur.execute(f"""
        SELECT {pk_col} FROM {table}
        WHERE StoreName=?
    """, (store_id,)).fetchall()

    ho_pks = set([str(r[0]) for r in rows])

    missing = list(store_pks - ho_pks)
    extra = list(ho_pks - store_pks)

    # 🔥 push to retry queue
    if missing:
        add_missing_to_queue(store_id, table, missing)

    cur.close()
    conn.close()

    return {
        "missing_in_ho": missing,
        "extra_in_ho": extra
    }