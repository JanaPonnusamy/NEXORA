
import gzip
import json
from fastapi import APIRouter, Request
from D_NEXORA_core.db_connection import get_connection

router = APIRouter(prefix="/sync")

@router.post("/chunk")
async def receive_chunk(request: Request):
    raw = await request.body()
    data = json.loads(gzip.decompress(raw))

    task_id = data["task_id"]
    chunk_no = data["chunk_no"]
    rows = data["rows"]

    conn = get_connection()
    cur = conn.cursor()

    # DEDUP CHECK
    exists = cur.execute("""
        SELECT COUNT(*) FROM sync_chunks
        WHERE task_id=? AND chunk_no=?
    """, (task_id, chunk_no)).fetchone()[0]

    if exists:
        return {"status": "ACK"}  # already processed

    # INSERT DATA (example)
    for r in rows:
        pass  # your insert logic here

    cur.execute("""
        INSERT INTO sync_chunks (task_id, chunk_no, status)
        VALUES (?, ?, 'DONE')
    """, (task_id, chunk_no))

    conn.commit()
    conn.close()

    return {"status": "ACK"}
