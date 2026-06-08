from pydantic import BaseModel
from typing import Optional


class CreateExportRequest(BaseModel):
    cycle_id: int
    supplier_code: str
    export_batch_no: int

    remarks: Optional[str] = None
