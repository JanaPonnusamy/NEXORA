from pydantic import BaseModel
from typing import List, Dict

class SyncTaskCreate(BaseModel):
    store_id: str
    tables: List[str]
    priority: str | None = None

class ChunkPayload(BaseModel):
    sync_id: str
    store_id: str
    table: str
    mode: str
    chunk_no: int
    total_chunks: int
    rows: List[Dict]
