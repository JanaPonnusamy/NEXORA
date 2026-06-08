
from fastapi import APIRouter
from D_NEXORA_core.db_connection import get_connection

router = APIRouter(prefix="/sync")

@router.get("/schedule")
def get_schedule():
    conn = get_connection()
    cur = conn.cursor()

    rows = cur.execute("""
        SELECT id, store_id, schedule_time, is_active
        FROM sync_schedule_master
        ORDER BY schedule_time
    """).fetchall()

    conn.close()

    return [{
        "id": r[0],
        "store": r[1],
        "time": str(r[2]),
        "active": r[3]
    } for r in rows]


@router.post("/schedule")
def create_schedule(payload: dict):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        INSERT INTO sync_schedule_master (store_id, schedule_time)
        VALUES (?, ?)
    """, (payload["store"], payload["time"]))

    conn.commit()
    conn.close()

    return {"status": "CREATED"}
