
import time
from task_engine import create_task

def run_scheduler():
    while True:
        print("Scheduler running...")

        # Example: trigger product sync for NMC
        create_task("NMC", "products", None)

        time.sleep(60)  # every 1 min
