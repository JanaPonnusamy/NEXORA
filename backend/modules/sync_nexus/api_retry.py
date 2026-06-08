
from fastapi import APIRouter
from D_NEXORA_core.db_connection import get_connection

router = APIRouter(prefix="/sync")

@router.get("/retry")
def get_retry():
    conn = get_connection()
    cur = conn.cursor()

    rows = cur.execute("""
        SELECT store_id, table_name, pk_value, retry_count, next_attempt
        FROM sync_retry_queue
        WHERE status='PENDING'
        ORDER BY id DESC
    """).fetchall()

    conn.close()

    return [{
        "store": r[0],
        "table": r[1],
        "pk": r[2],
        "retry": r[3],
        "next": str(r[4]) if r[4] else None
    } for r in rows]


@router.post("/retry-now")
def retry_now(payload: dict):
    # trigger immediate retry (simplified)
    return {"status": "TRIGGERED"}
