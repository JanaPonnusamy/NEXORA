import os

ENABLE_AUDIT_LOG = False

HO_LOG_PATH = "D:/NEXORA/logs/ho"
SA_LOG_PATH = "D:/NEXORA/logs/store_agent"

def ensure_path(path):
    if ENABLE_AUDIT_LOG:
        os.makedirs(path, exist_ok=True)