
import requests
from D_NEXORA_core.db_connection import get_connection
from D_NEXORA_core.logger import logger

WEBHOOK_URL = "https://your-webhook-url"
EMAIL_API = "https://your-email-api"


def send_webhook(message):
    try:
        requests.post(WEBHOOK_URL, json={"text": message})
    except:
        pass


def send_email(subject, message):
    try:
        requests.post(EMAIL_API, json={
            "subject": subject,
            "body": message
        })
    except:
        pass


def check_alerts():
    conn = get_connection()
    cur = conn.cursor()

    rows = cur.execute("""
        SELECT table_name, COUNT(*) as cnt
        FROM sync_retry_queue
        WHERE status='PENDING' AND retry_count >= 3
        GROUP BY table_name
    """).fetchall()

    for table, cnt in rows:
        if cnt > 10:
            msg = f"High failures in {table}: {cnt}"
            logger.error(msg)
            send_webhook(msg)
            send_email("Sync Alert", msg)

    errors = cur.execute("""
        SELECT TOP 3 error_message, COUNT(*) as cnt
        FROM sync_retry_queue
        WHERE error_message IS NOT NULL
        GROUP BY error_message
        ORDER BY cnt DESC
    """).fetchall()

    for err, cnt in errors:
        if cnt > 5:
            msg = f"Frequent error: {err} ({cnt})"
            logger.error(msg)
            send_webhook(msg)

    conn.close()
