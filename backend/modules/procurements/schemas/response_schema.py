from typing import Any, Optional, List
from pydantic import BaseModel


class ApiResponse(BaseModel):
    success: bool
    message: str
    data: Optional[Any] = None


class PaginatedResponse(BaseModel):
    success: bool
    message: str
    total_count: int
    page: int
    page_size: int
    data: List[Any]


class ErrorResponse(BaseModel):
    success: bool = False
    message: str
    error_code: Optional[str] = None
    errors: Optional[Any] = None


class CycleResponse(BaseModel):
    cycle_id: int
    store_name: str
    cycle_no: int
    live_refresh_count: int
    last_refresh_id: int | None


class RefreshResponse(BaseModel):
    refresh_id: int
    cycle_id: int
    refresh_no: int
    refresh_status: str
    min_days: float
    max_days: float


class AssignmentResponse(BaseModel):
    assignment_id: int
    order_item_id: int
    supplier_code: str
    assigned_qty: float
    assignment_status: str


class ExportResponse(BaseModel):
    export_uid: str
    export_batch_no: int
    total_products: int


class ValidationResponse(BaseModel):
    assignment_id: int
    grn_no: Optional[str] = None
    supplier_bill_no: Optional[str] = None
    received_qty: Optional[float] = None
