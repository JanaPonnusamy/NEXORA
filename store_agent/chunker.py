
import gzip
import json
from config import CHUNK_SIZE

def build_chunks(rows, columns):
    chunks = []

    for i in range(0, len(rows), CHUNK_SIZE):
        batch = rows[i:i+CHUNK_SIZE]

        data = [dict(zip(columns, r)) for r in batch]

        raw = json.dumps(data).encode()
        compressed = gzip.compress(raw)

        chunks.append(compressed)

    return chunks
