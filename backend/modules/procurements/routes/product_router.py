from fastapi import APIRouter

from fastapi.responses import JSONResponse

from modules.procurements.services.product_service import (
    load_supplier_products
)

router = APIRouter(
    prefix="/procurement/products",
    tags=["Procure Products"]
)

@router.get("/by-supplier")

def get_supplier_products_api(

    refresh_id: int,
    supplier_code: int,
    store_name: str

):

    try:

        data = load_supplier_products(

            refresh_id,
            supplier_code,
            store_name

        )

        return {
            "success": True,
            "data": data
        }

    except Exception as error:

        print("")
        print("===================================")
        print("PRODUCT API ERROR")
        print("===================================")
        print(str(error))

        return JSONResponse(

            status_code=500,

            content={

                "success": False,

                "message": str(error),

                "data": []

            }
        )
