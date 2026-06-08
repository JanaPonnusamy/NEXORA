from fastapi import APIRouter

from modules.procurements.services.supplier_service import (
    load_supplier_queue
)

router = APIRouter(
    prefix="/procurement/suppliers",
    tags=["Procure Suppliers"]
)

@router.get("/queue")

def get_supplier_queue_api(
    refresh_id: int,
    store_name: str
):

    data = load_supplier_queue(
        refresh_id,
        store_name
    )

    return {
        "success": True,
        "data": data
    }
