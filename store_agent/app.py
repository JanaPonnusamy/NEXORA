import threading
import sys
import traceback

from store_agent.poller import poll
from store_agent.heartbeat import start_heartbeat_loop
from store_agent.config import STORE_ID


def run_heartbeat():
    try:
        start_heartbeat_loop(STORE_ID, 5)
    except Exception as e:
        print(f"❌ HEARTBEAT CRASH → {e}")
        traceback.print_exc()


def run_poller():
    try:
        poll()
    except Exception as e:
        print(f"❌ POLLER CRASH → {e}")
        traceback.print_exc()


if __name__ == "__main__":
    print(f"\n🚀 STORE AGENT STARTED → {STORE_ID}\n")

    # 🔥 HEARTBEAT THREAD
    hb_thread = threading.Thread(
        target=run_heartbeat,
        daemon=True
    )
    hb_thread.start()

    # 🔥 MAIN POLLER (BLOCKING)
    run_poller()