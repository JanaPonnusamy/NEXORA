import os
import csv
import pandas as pd
from datetime import datetime

LOG_DIR = "D:/NEXORA/logs"


def ensure_dir():
    if not os.path.exists(LOG_DIR):
        os.makedirs(LOG_DIR)


# ================= EXISTING FUNCTIONS (DON'T BREAK SYSTEM) =================

def now():
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def write_csv(path, filename, headers, rows):
    # 🔥 FIX: ensure full directory exists
    full_path = os.path.join(path)

    if not os.path.exists(full_path):
        os.makedirs(full_path, exist_ok=True)

    file_path = os.path.join(full_path, filename)
    file_exists = os.path.exists(file_path)

    import csv
    with open(file_path, mode="a", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)

        if not file_exists:
            writer.writerow(headers)

        writer.writerows(rows)


# ================= NEW HASH AUDIT =================

def write_hash_audit(table, rows):
    ensure_dir()

    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    file_path = os.path.join(LOG_DIR, f"hash_audit_{table}_{timestamp}.xlsx")

    df = pd.DataFrame(rows)

    if df.empty:
        return

    # Sheet 1 → Hash Compare
    df_hash = df[[
        "pk_hash",
        "sa_row_hash",
        "ho_row_hash",
        "status"
    ]]

    # Sheet 2 → Raw Compare
    df_raw = df[[
        "pk_hash",
        "sa_data",
        "ho_data",
        "status"
    ]]

    with pd.ExcelWriter(file_path, engine="xlsxwriter") as writer:
        df_hash.to_excel(writer, sheet_name="HASH_COMPARE", index=False)
        df_raw.to_excel(writer, sheet_name="RAW_COMPARE", index=False)

    print(f"📊 HASH AUDIT SAVED → {file_path}")