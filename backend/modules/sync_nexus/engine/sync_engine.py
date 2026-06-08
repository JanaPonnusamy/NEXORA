
import threading
import time
from queue import Queue
from D_NEXORA_core.db_connection import get_connection

sync_queue = Queue()
is_worker_running = False

def add_task(store_code):
    sync_queue.put(store_code)

def worker():
    global is_worker_running

    while True:
        store = sync_queue.get()

        conn = get_connection()
        cur = conn.cursor()

        try:
            cur.execute("INSERT INTO sync_tasks (store_code, status) VALUES (?, 'RUNNING')", store)
            conn.commit()

            log(cur, store, "STARTED")

            for i in range(5):
                time.sleep(1)
                log(cur, store, f"Step {i+1}")

            cur.execute("UPDATE sync_tasks SET status='DONE' WHERE store_code=? AND status='RUNNING'", store)
            log(cur, store, "COMPLETED")

        except Exception as e:
            log(cur, store, f"FAILED: {str(e)}")
            cur.execute("UPDATE sync_tasks SET status='FAILED' WHERE store_code=? AND status='RUNNING'", store)

        conn.commit()
        cur.close()
        conn.close()

        sync_queue.task_done()

def log(cur, store, message):
    cur.execute("INSERT INTO sync_logs (store_code, message, status) VALUES (?, ?, 'INFO')", store, message)

def start_worker():
    global is_worker_running
    if not is_worker_running:
        t = threading.Thread(target=worker, daemon=True)
        t.start()
        is_worker_running = True
