from pydantic import BaseModel
from typing import Optional


class CreateAssignmentRequest(BaseModel):
    order_item_id: int
    cycle_id: int
    refresh_id: int

    product_code: str
    supplier_code: str

    assigned_qty: float

    remarks: Optional[str] = None
