from pydantic import BaseModel

from typing import Optional


class CreateCycleRequest(BaseModel):

    store_name: str

    rolling_days: int = 90

    remarks: Optional[str] = None


class CloseCycleRequest(BaseModel):

    cycle_id: int

    remarks: Optional[str] = None