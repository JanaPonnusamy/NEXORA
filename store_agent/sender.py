
import requests
from config import HO_URL

def send_chunk(store_id, table, chunk_no, total, data):
    headers = {
        "Content-Encoding": "gzip",
        "Content-Type": "application/json"
    }

    requests.post(
        f"{HO_URL}/sync/chunk",
        params={
            "store_id": store_id,
            "table": table,
            "chunk_no": chunk_no,
            "total": total
        },
        headers=headers,
        data=data
    )
