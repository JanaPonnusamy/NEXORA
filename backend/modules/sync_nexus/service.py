from .repository import insert_chunk, update_chunk_status, is_duplicate_chunk
from .processor import process_transaction
from .recovery import mark_retry_done
from .progress_tracker import update_task_status

from D_NEXORA_core.audit_logger import write_csv, now
from D_NEXORA_core.config_audit import HO_LOG_PATH

# 🔥 FIXED WS IMPORT
from modules.sync_nexus.ws_manager import broadcast_sync


def process_chunk(payload):
    sync_id = payload["sync_id"]
    store_id = payload["store_id"].strip().upper()
    table = payload["table"]
    chunk_no = payload["chunk_no"]
    total_chunks = payload["total_chunks"]
    rows = payload["rows"]

    # ---------- DUPLICATE CHECK ----------
    if is_duplicate_chunk(sync_id, store_id, table, chunk_no):
        write_csv(
            HO_LOG_PATH,
            "ho_chunk_log.csv",
            ["time", "sync_id", "store_id", "chunk_no", "rows", "status"],
            [[now(), sync_id, store_id, chunk_no, len(rows), "SKIPPED_DUPLICATE"]]
        )

        # 🔥 WS LOG
        broadcast_sync("chunk_log", {
            "store_id": store_id,
            "table": table,
            "chunk_no": chunk_no,
            "total_chunks": total_chunks,
            "rows": len(rows),
            "message": f"Duplicate chunk skipped"
        })

        return {"status": "SUCCESS"}

    # ---------- INSERT TRACK ----------
    insert_chunk(sync_id, store_id, table, chunk_no, total_chunks)

    # 🔥 WS RECEIVED
    broadcast_sync("chunk_log", {
        "store_id": store_id,
        "table": table,
        "chunk_no": chunk_no,
        "total_chunks": total_chunks,
        "rows": len(rows),
        "message": f"Chunk {chunk_no}/{total_chunks} received"
    })

    # ---------- LOG RECEIVED ----------
    write_csv(
        HO_LOG_PATH,
        "ho_chunk_log.csv",
        ["time", "sync_id", "store_id", "chunk_no", "rows", "status"],
        [[now(), sync_id, store_id, chunk_no, len(rows), "RECEIVED"]]
    )

    # ---------- PROCESS ----------
    try:
        process_transaction(payload)

        # 🔥 WS SUCCESS (MERGE DONE)
        broadcast_sync("sync_log", {
            "store_id": store_id,
            "table": table,
            "chunk_no": chunk_no,
            "message": f"Processed chunk {chunk_no}"
        })

        status = "SUCCESS"

    except Exception as e:
        write_csv(
            HO_LOG_PATH,
            "ho_chunk_log.csv",
            ["time", "sync_id", "store_id", "chunk_no", "rows", "status"],
            [[now(), sync_id, store_id, chunk_no, len(rows), f"ERROR:{str(e)}"]]
        )

        # 🔥 WS ERROR
        broadcast_sync("sync_log", {
            "store_id": store_id,
            "table": table,
            "chunk_no": chunk_no,
            "message": f"ERROR: {str(e)}"
        })

        raise

    # ---------- UPDATE STATUS ----------
    update_chunk_status(sync_id, store_id, table, chunk_no, "PROCESSED")

    # ---------- LOG SUCCESS ----------
    write_csv(
        HO_LOG_PATH,
        "ho_chunk_log.csv",
        ["time", "sync_id", "store_id", "chunk_no", "rows", "status"],
        [[now(), sync_id, store_id, chunk_no, len(rows), status]]
    )

    # 🔥 WS PROCESSED CONFIRM
    broadcast_sync("chunk_log", {
        "store_id": store_id,
        "table": table,
        "chunk_no": chunk_no,
        "total_chunks": total_chunks,
        "rows": len(rows),
        "message": f"Chunk {chunk_no} processed"
    })

    # ---------- TASK COMPLETION ----------
    update_task_status(sync_id, store_id, table)

    # ---------- RETRY CLEANUP ----------
    try:
        for r in rows:
            if "pk" in r:
                mark_retry_done(store_id, table, r["pk"])
    except Exception as e:
        print("Retry cleanup failed:", str(e))

    return {"status": "SUCCESS"}