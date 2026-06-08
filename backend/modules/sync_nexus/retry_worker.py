
import time
import requests
from D_NEXORA_core.logger import logger
from .recovery import get_retry_batch, mark_retry_failed, mark_retry_done

STORE_API_MAP = {}

def fetch_from_store(store_id, table, pk):
    url = STORE_API_MAP.get(store_id)
    if not url:
        raise Exception(f"No store endpoint for {store_id}")

    resp = requests.post(url, json={"table": table, "pk": pk})

    if resp.status_code != 200:
        raise Exception("Store fetch failed")

    return resp.json()


def run_worker(interval=10):
    logger.info("Retry worker started")

    while True:
        try:
            from D_NEXORA_core.db_connection import get_connection
            conn = get_connection()
            cur = conn.cursor()

            cur.execute("""
                MERGE sync_worker_status AS t
                USING (SELECT 1 as id) s
                ON t.id = s.id
                WHEN MATCHED THEN UPDATE SET last_seen=GETDATE()
                WHEN NOT MATCHED THEN INSERT(id,last_seen) VALUES(1,GETDATE());
            """)

            conn.commit()
            cur.close()
            conn.close()

            tasks = get_retry_batch(limit=20)

            for store_id, table, pk in tasks:
                try:
                    row_data = fetch_from_store(store_id, table, pk)

                    payload = {
                        "sync_id": "retry",
                        "store_id": store_id,
                        "table": table,
                        "mode": "TRANSACTION_DELTA",
                        "chunk_no": 1,
                        "total_chunks": 1,
                        "rows": [{
                            "pk": pk,
                            "data": row_data
                        }]
                    }

                    from .service import process_chunk
                    process_chunk(payload)

                    mark_retry_done(store_id, table, pk)

                except Exception as e:
                    logger.error(f"Retry failed {store_id}-{table}-{pk}: {e}")
                    mark_retry_failed(store_id, table, pk, str(e))

        except Exception as e:
            logger.error(f"Worker crash: {e}")

        time.sleep(interval)
