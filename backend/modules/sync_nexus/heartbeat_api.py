from fastapi import APIRouter, Request
from D_NEXORA_core.db_connection import get_connection
from modules.sync_nexus.ws_manager import broadcast

router = APIRouter()


@router.post("/sync/heartbeat")
async def heartbeat(req: Request):
    conn = None
    cursor = None

    try:
        data = await req.json()
        store_id = data.get("store_id")

        if not store_id:
            return {"status": "error", "message": "store_id missing"}

        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            UPDATE stores
            SET 
                last_seen = GETDATE(),
                connection_status = 'online'
            WHERE StoreName = ?
        """, (store_id,))

        if cursor.rowcount == 0:
            return {"status": "error", "message": "invalid store_id"}

        conn.commit()

        # 🔥 PUSH TO UI
        await broadcast("heartbeat", {
            "store_id": str(store_id),
            "status": "online"
        })
        return {"status": "ok"}

    except Exception as e:
        print("HEARTBEAT ERROR:", str(e))
        return {"status": "error"}

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()