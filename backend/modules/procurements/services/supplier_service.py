from modules.procurements.repository.supplier_repo import (
    get_supplier_queue
)

def load_supplier_queue(
    refresh_id,
    store_name
):

    return get_supplier_queue(
        refresh_id,
        store_name
    )
