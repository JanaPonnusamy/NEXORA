
from modules.procurements.repository.product_repo import (
    get_supplier_products
)

def load_supplier_products(

    refresh_id,
    supplier_code,
    store_name

):

    return get_supplier_products(

        refresh_id,
        supplier_code,
        store_name

    )
