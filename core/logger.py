import logging
import os

LOG_PATH = "D:/NEXORA/logs"
os.makedirs(LOG_PATH, exist_ok=True)

logging.basicConfig(
    level=logging.CRITICAL  # 🔥 disable file logging
)

logger = logging.getLogger("sync")