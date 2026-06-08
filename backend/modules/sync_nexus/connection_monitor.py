import time
import asyncio
from D_NEXORA_core.db_connection import get_connection
from modules.sync_nexus.ws_manager import broadcast

CHECK_INTERVAL = 10
OFFLINE_THRESHOLD = 60


async def push_offline(store_ids):
    for store_id in store_ids:
        await broadcast("heartbeat", {
            "store_id": store_id,
            "status": "offline"
        })


def run_connection_monitor():
    print("🟢 Connection monitor started...")

    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)

    while True:
        conn = None
        cursor = None

        try:
            conn = get_connection()
            cursor = conn.cursor()

            cursor.execute("""
                SELECT StoreCode
                FROM stores
                WHERE 
                    connection_status = 'online'
                    AND last_seen IS NOT NULL
                    AND DATEDIFF(SECOND, last_seen, GETDATE()) > ?
            """, OFFLINE_THRESHOLD)

            rows = cursor.fetchall()
            offline_ids = [str(r[0]).upper() for r in rows]

            if offline_ids:
                placeholders = ",".join(["?"] * len(offline_ids))

                cursor.execute(f"""
                    UPDATE stores
                    SET connection_status = 'offline'
                    WHERE UPPER(StoreCode) IN ({placeholders})
                """, offline_ids)

                conn.commit()

                loop.run_until_complete(push_offline(offline_ids))

                print(f"🔴 OFFLINE (timeout): {offline_ids}")

        except Exception as e:
            print("❌ MONITOR ERROR:", str(e))

        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()

        time.sleep(CHECK_INTERVAL)