from fastapi import APIRouter
from D_NEXORA_core.db_connection import get_connection

router = APIRouter(prefix="/products")


def run_sp(query, params):
    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute(query, params)

        if not cursor.description:
            return []

        columns = [col[0] for col in cursor.description]
        rows = cursor.fetchall()

        return [dict(zip(columns, row)) for row in rows]

    except Exception as e:
        print("❌ DB ERROR:", str(e))
        return []

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


@router.get("/store")
def get_store_products(store: str, q: str = "", onlyStock: int = 0):
    return run_sp(
        "EXEC sp_ProductStoreGrid @StoreName=?, @SearchText=?, @OnlyStock=?",
        (store, q if q else None, onlyStock)
    )


@router.get("/batch")
def get_batch(store: str, product: int):
    return run_sp(
        "EXEC sp_BatchDetails @StoreName=?, @ProductCode=?",
        (store, product)
    )


@router.get("/purchase")
def get_purchase(store: str, product: int):
    return run_sp(
        "EXEC sp_nmstock_get_purchases @StoreCode=?, @ProductCode=?",
        (store, product)
    )


@router.get("/sales")
def get_sales(store: str, product: int):
    return run_sp(
        "EXEC sp_nmstock_get_sales @StoreCode=?, @ProductCode=?",
        (store, product)
    )


@router.get("/chart")
def get_chart(store: str, product: int):
    return run_sp(
        "EXEC usp_GetProductTransTimelineChart @ProductCode=?, @StoreName=?",
        (product, store)
    )


@router.get("/bill")
def get_bill(store: str, bnumber: str, billDate: str):
    return run_sp(
        "EXEC sp_nmstock_get_bill_items @StoreCode=?, @BNumber=?, @BillDate=?",
        (store, bnumber, billDate)
    )