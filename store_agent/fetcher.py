from datetime import datetime
import traceback


# ================= LOGGER =================
def log(level, msg):
    print(f"[{level}] [FETCH] {msg}")


# ================= MONTH CUTOFF =================
def get_month_cutoff(months: int):
    if not months or months <= 0:
        return None

    now = datetime.now()
    start_month = datetime(now.year, now.month, 1)

    month = start_month.month - (months - 1)
    year = start_month.year

    while month <= 0:
        month += 12
        year -= 1

    return datetime(year, month, 1)


# ================= MAIN FETCH =================
def fetch_data(
    conn,
    table,
    columns,
    store_id,
    watermark=None,
    watermark_column=None,
    custom_where=None,
    window_days=None,
    window_months=None
):
    cur = conn.cursor()

    try:
        # 🔥 REMOVE StoreName (SA DB may not have it)
        store_columns = [c for c in columns if c.lower() != "storename"]

        if not store_columns:
            log("ERROR", f"{table} → NO VALID COLUMNS")
            return []

        base_query = f"SELECT {','.join(store_columns)} FROM {table}"

        conditions = []
        params = []

        # ================= WATERMARK MODE =================
        if watermark_column and watermark:
            conditions.append(f"{watermark_column} >= ?")
            params.append(watermark)

        # ================= WINDOW MODE =================
        elif watermark_column:
            if window_days:
                conditions.append(
                    f"{watermark_column} >= DATEADD(DAY, -{int(window_days)}, GETDATE())"
                )

            elif window_months:
                conditions.append(
                    f"{watermark_column} >= DATEADD(MONTH, -{int(window_months)}, GETDATE())"
                )

        # ================= CUSTOM WHERE =================
        if custom_where:
            conditions.append(f"({custom_where})")

        # ================= FINAL QUERY =================
        if conditions:
            query = base_query + " WHERE " + " AND ".join(conditions)
        else:
            query = base_query

        #log("INFO", f"{table} → QUERY → {query}")

        # ================= EXECUTE =================
        cur.execute(query, params)
        rows = cur.fetchall()

        if not rows:
            log("INFO", f"{table} → NO ROWS RETURNED")
            return []

        # ================= MAP RESULT =================
        result = []

        for r in rows:
            row_dict = {}
            for i, col in enumerate(store_columns):
                row_dict[col] = r[i]
            result.append(row_dict)

        #log("INFO", f"{table} → FETCHED {len(result)} ROWS")

        return result

    except Exception as e:
        log("ERROR", f"{table} → FETCH FAILED → {e}")
        traceback.print_exc()
        return []

    finally:
        cur.close()