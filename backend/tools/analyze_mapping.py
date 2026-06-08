import pyodbc
from D_NEXORA_core.db_connection import get_connection
from D_NEXORA_core.audit_logger import write_csv, now
from D_NEXORA_core.config_audit import HO_LOG_PATH


def analyze_mapping(store_id, table):
    conn = get_connection()
    cur = conn.cursor()

    print(f"\n🔍 ANALYZING: {store_id} | {table}\n")

    # ================= HO SCHEMA =================
    ho_cols = cur.execute(f"""
        SELECT COLUMN_NAME
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_NAME = ?
        ORDER BY ORDINAL_POSITION
    """, (table,)).fetchall()

    ho_order = [c[0] for c in ho_cols]

    print("✅ HO COLUMN ORDER:")
    for i, c in enumerate(ho_order):
        print(f"{i+1}. {c}")

    # ================= MAPPING =================
    mapping_rows = cur.execute("""
        SELECT id, store_column, ho_column, is_pk
        FROM column_mapping
        WHERE store_id=? AND table_name=? AND is_active=1
        ORDER BY id
    """, (store_id, table)).fetchall()

    mapping_ho = [r[2] for r in mapping_rows]
    mapping_store = [r[1] for r in mapping_rows]

    print("\n✅ MAPPING ORDER (HO side):")
    for i, c in enumerate(mapping_ho):
        print(f"{i+1}. {c}")

    # ================= CHECK 1: MISSING =================
    missing_in_mapping = set(ho_order) - set(mapping_ho)
    extra_in_mapping = set(mapping_ho) - set(ho_order)

    # ================= CHECK 2: ORDER =================
    order_mismatch = []

    for i, col in enumerate(mapping_ho):
        if i < len(ho_order):
            if col != ho_order[i]:
                order_mismatch.append((i, col, ho_order[i]))

    # ================= CHECK 3: DUPLICATES =================
    duplicates = [c for c in mapping_ho if mapping_ho.count(c) > 1]

    # ================= OUTPUT =================
    print("\n🚨 ANALYSIS RESULT:")

    if missing_in_mapping:
        print(f"❌ Missing in mapping: {missing_in_mapping}")

    if extra_in_mapping:
        print(f"❌ Extra in mapping: {extra_in_mapping}")

    if order_mismatch:
        print(f"❌ Order mismatch detected (first 10):")
        for m in order_mismatch[:10]:
            print(f"Index {m[0]} → mapping:{m[1]} | HO:{m[2]}")

    if duplicates:
        print(f"❌ Duplicate columns in mapping: {set(duplicates)}")

    if not (missing_in_mapping or extra_in_mapping or order_mismatch or duplicates):
        print("✅ Mapping is PERFECT (order + structure match)")

    # ================= CSV LOG =================
    write_csv(
        HO_LOG_PATH,
        "mapping_vs_schema.csv",
        ["index", "mapping_col", "ho_col"],
        [
            [i, mapping_ho[i] if i < len(mapping_ho) else None,
             ho_order[i] if i < len(ho_order) else None]
            for i in range(max(len(mapping_ho), len(ho_order)))
        ]
    )

    conn.close()


if __name__ == "__main__":
    analyze_mapping("NMC", "products")