import logging
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent

if str(ROOT_DIR) not in sys.path:
    sys.path.append(str(ROOT_DIR))

# 🔴 kill all access logs (HTTP + WebSocket)
logging.getLogger("uvicorn.access").disabled = True
logging.getLogger("uvicorn.error").setLevel(logging.WARNING)

from fastapi import FastAPI
from fastapi import WebSocket

from modules.procurements.routes.product_router import (
    router as product_router
)
from fastapi.middleware.cors import CORSMiddleware
import threading
import asyncio
from fastapi import WebSocket
from modules.sync_nexus.ws_manager import connect, disconnect
from modules.sync_nexus.retry_worker import run_worker
from modules.sync_nexus.connection_monitor import run_connection_monitor
from modules.sync_nexus.api import set_main_loop
# ================= APP =================
app = FastAPI()

app.include_router(product_router)

# ================= CORS =================
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ================= ROOT =================
@app.get("/")
def root():
    return {"status": "Backend running"}

# ================= ROUTERS =================
from modules.sync_nexus.api import router as sync_router
from modules.sync_nexus.api_retry import router as retry_router
from modules.sync_nexus.api_schedule import router as schedule_router
from modules.sync_nexus.heartbeat_api import router as heartbeat_router
from modules.stock_nexus.api import router as stock_router

app.include_router(sync_router)
app.include_router(retry_router)
app.include_router(schedule_router)
app.include_router(heartbeat_router)
app.include_router(stock_router)

# =========================================================
# PROCUREMENT ROUTERS
# =========================================================

from modules.procurements.api.cycle_api import (
    router as procurement_cycle_router
)

from modules.procurements.api.refresh_api import (
    router as procurement_refresh_router
)

from modules.procurements.api.assignment_api import (
    router as procurement_assignment_router
)

from modules.procurements.api.export_api import (
    router as procurement_export_router
)

app.include_router(procurement_cycle_router)
app.include_router(procurement_refresh_router)
app.include_router(procurement_assignment_router)
app.include_router(procurement_export_router)

# =========================================================
# AUTH ROUTER
# =========================================================

from modules.procurements.api.auth_api import (
    router as procurement_auth_router
)

app.include_router(procurement_auth_router)

# =========================================================
# HEALTH ROUTER
# =========================================================

from modules.procurements.api.health_api import (

router as procurement_health_router
)

app.include_router(procurement_health_router)

# ================= STARTUP CONTROL =================
worker_started = False

@app.on_event("startup")
async def startup_event():
    global worker_started

    if worker_started:
        return

    # 🔥 WAIT for event loop stabilization
    await asyncio.sleep(1)
    # 🔥 THIS IS MISSING (CRITICAL)
    set_main_loop(asyncio.get_running_loop())
    threading.Thread(target=run_worker, daemon=True).start()
    threading.Thread(target=run_connection_monitor, daemon=True).start()
    worker_started = True

# ================= WS =================
@app.websocket("/ws/sync")
async def websocket_sync(ws: WebSocket):
    await connect(ws)

    try:
        while True:
            await ws.receive_text()  # keep alive
    except:
        disconnect(ws)
from modules.procurements.api.session_api import (
    router as procurement_session_router
)

from modules.procurements.api.supplier_api import (
    router as procurement_supplier_router
)

app.include_router(
    procurement_session_router
)

app.include_router(
    procurement_supplier_router
)