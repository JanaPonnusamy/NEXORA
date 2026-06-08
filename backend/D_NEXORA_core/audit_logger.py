import os
import csv
from datetime import datetime

BASE_PATH = "D:/NEXORA/logs/sync_debug"


def now():
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


# ================= OLD CSV SUPPORT (KEEP THIS) =================
def write_csv(base_path, filename, headers, rows):
    import os
    import csv

    os.makedirs(base_path, exist_ok=True)
    file_path = os.path.join(base_path, filename)

    file_exists = os.path.exists(file_path)

    with open(file_path, "a", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)

        if not file_exists:
            writer.writerow(headers)

        writer.writerows(rows)

def log_sync_stage(*args, **kwargs):
    return