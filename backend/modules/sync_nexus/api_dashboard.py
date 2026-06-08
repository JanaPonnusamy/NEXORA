
from fastapi import APIRouter
from D_NEXORA_core.db_connection import get_connection

router = APIRouter()

@router.get("/sync/dashboard")
def dashboard():
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
    SELECT store_id, total_chunks, processed_chunks, status
    FROM sync_store_summary
    """)
    rows = cur.fetchall()

    data = []
    for r in rows:
        data.append({
            "store": r[0],
            "total": r[1],
            "done": r[2],
            "status": r[3]
        })

    conn.close()
    return {"stores": data}
