from fastapi import WebSocket
from typing import List
import json
import asyncio

connections: List[WebSocket] = []
main_loop = None   # 🔥 CRITICAL


async def connect(ws):
    global main_loop

    await ws.accept()
    connections.append(ws)

    print("🟢 WS CLIENT CONNECTED")   # 👈 ADD THIS

    if main_loop is None:
        main_loop = asyncio.get_running_loop()


def disconnect(ws: WebSocket):
    if ws in connections:
        connections.remove(ws)


async def broadcast(event_type: str, data: dict):
    payload = {
        "type": event_type,
        "data": data
    }

    dead = []

    for ws in connections:
        try:
            await ws.send_text(json.dumps(payload))
        except:
            dead.append(ws)

    for ws in dead:
        disconnect(ws)


# 🔥 THIS IS THE FIX YOU WERE MISSING
def broadcast_sync(event_type: str, data: dict):
    if main_loop is None:
        print("⚠️ WS LOOP NOT READY")
        return

    asyncio.run_coroutine_threadsafe(
        broadcast(event_type, data),
        main_loop
    )