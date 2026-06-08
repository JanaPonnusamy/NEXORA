import requests
import socket
import time
from datetime import datetime


HO_URL = "http://127.0.0.1:8000/sync/heartbeat"


def get_ip():
    try:
        return socket.gethostbyname(socket.gethostname())
    except:
        return "unknown"


def send_heartbeat(store_id):
    payload = {
        "store_id": store_id,
        "ip": get_ip(),
        "timestamp": datetime.now().isoformat()
    }

    try:
        requests.post(HO_URL, json=payload, timeout=10)
    except Exception as e:
        print("Heartbeat failed:", e)


def start_heartbeat_loop(store_id, interval=10):
    print(f"Heartbeat started for {store_id}")

    while True:
        send_heartbeat(store_id)
        time.sleep(interval)