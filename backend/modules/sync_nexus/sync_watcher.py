
import logging
logger = logging.getLogger("sync_watcher")

def watch(stage, table, data):
    if stage == "MERGE" and data == 0:
        logger.error(f"{table} → MERGE DID NOTHING")

    if stage == "HASH_MISMATCH":
        logger.error(f"{table} → HASH MISMATCH DETECTED")
