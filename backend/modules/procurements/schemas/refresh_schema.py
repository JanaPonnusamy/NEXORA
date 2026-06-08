from pydantic import BaseModel
from typing import Optional


class RefreshCycleRequest(BaseModel):

    cycle_id: int

    min_days: float

    max_days: float

    remarks: Optional[str] = None