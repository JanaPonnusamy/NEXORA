import logging

logger = logging.getLogger("sync_watcher")

def watch_pipeline(table, stage, data):
    try:
        if stage == "DIFF":
            new = sum(1 for r in data if r.get("status") == "NEW")
            mismatch = sum(1 for r in data if r.get("status") == "MISMATCH")

            logger.info(f"{table} → NEW={new}, MISMATCH={mismatch}")

            if new > 1000:
                logger.error(f"{table} → PK HASH BROKEN (too many NEW)")

            if mismatch > 1000:
                logger.error(f"{table} → ROW HASH BROKEN")

        elif stage == "MERGE":
            ins = data.get("insert", 0)
            upd = data.get("update", 0)

            logger.info(f"{table} → INSERT={ins}, UPDATE={upd}")

            if ins > 0 and upd == 0:
                logger.warning(f"{table} → Only INSERT happening")

            if ins == 0 and upd == 0:
                logger.error(f"{table} → MERGE FAILED")

    except Exception as e:
        logger.error(f"WATCH ERROR: {str(e)}")