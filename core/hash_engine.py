import hashlib
from datetime import datetime, date
from decimal import Decimal


# ================= LOGGER =================
def log(level, msg):
    print(f"[{level}] [HASH] {msg}")


# ================= NORMALIZE =================
def normalize(val):
    try:
        if val is None:
            return ""

        # ================= DATETIME =================
        if isinstance(val, (datetime, date)):
            if val.year == 1900:
                return ""
            return val.strftime("%Y-%m-%d %H:%M:%S")

        # ================= STRING =================
        if isinstance(val, str):
            v = val.strip()
            if v == "" or v.upper() in ["NULL", "NONE"]:
                return ""
            return v.upper()

        # ================= BOOLEAN =================
        if isinstance(val, bool):
            return "1" if val else "0"

        # ================= FLOAT =================
        if isinstance(val, (float, Decimal)):
            return str(round(float(val), 4))

        # ================= INTEGER =================
        if isinstance(val, int):
            return str(val)

        # ================= FALLBACK =================
        return str(val).strip().upper()

    except Exception as e:
        log("ERROR", f"NORMALIZE FAIL → {val} → {e}")
        return ""


# ================= SAFE JOIN =================
def safe_join(values):
    return "|".join(v if v is not None else "" for v in values)


# ================= PK HASH =================
def generate_pk_hash(data, pk_columns, store_id=None):
    try:
        values = [normalize(data.get(c)) for c in pk_columns]

        # 🔥 CRITICAL FIX
        if store_id:
            values.append(normalize(store_id))

        return hashlib.md5(safe_join(values).encode()).hexdigest()
    except Exception as e:
        log("ERROR", f"PK HASH FAIL → {e} → {data}")
        return ""

# ================= ROW HASH =================
IGNORE_COLUMNS = {
    "syncdatetime",
    "createddate",
    "modifieddate",
    "lastmodifieddate"
}

def generate_row_hash(data, columns):
    try:
        values = [
            normalize(data.get(c))
            for c in columns
            if c and c.lower() not in IGNORE_COLUMNS   # 🔥 FIX
        ]
        return hashlib.md5(safe_join(values).encode()).hexdigest()
    except Exception as e:
        log("ERROR", f"ROW HASH FAIL → {e} → {data}")
        return ""


# ================= DEBUG COMPARE =================
def debug_compare(sa_row, ho_row, columns):
    """
    Compare SA vs HO row column-wise (for deep debugging)
    """
    mismatches = []

    for col in columns:
        sa_val = normalize(sa_row.get(col))
        ho_val = normalize(ho_row.get(col))

        if sa_val != ho_val:
            mismatches.append({
                "column": col,
                "sa": sa_val,
                "ho": ho_val
            })

    return mismatches