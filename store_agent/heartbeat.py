import requests
import socket
import time
from datetime import datetime

HO_URL = "http://127.0.0.1:8000/sync/heartbeat"

session = requests.Session()


def get_ip():
    try:
        return socket.gethostbyname(socket.gethostname())
    except:
        return "unknown"


def send_heartbeat(store_id):
    start = time.time()

    try:
        res = session.post(
            HO_URL,
            json={
                "store_id": store_id,
                "ip": get_ip(),
                "timestamp": datetime.now().isoformat()
            },
            timeout=5
        )

        duration = round(time.time() - start, 3)



    except Exception as e:
        print(f"[HB ERROR] {datetime.now().strftime('%H:%M:%S')} → {e}")


def start_heartbeat_loop(store_id, interval=5):
    print(f"🔥 HEARTBEAT LOOP STARTED → {store_id}")

    while True:
        send_heartbeat(store_id)
        time.sleep(interval)