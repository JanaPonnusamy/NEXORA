import time
import requests
from datetime import datetime


MAX_RETRY = 3
INITIAL_DELAY = 1
TIMEOUT = 60


# ================= LOGGER =================
def log(level, msg):
    print(f"[{level}] [{datetime.now().strftime('%H:%M:%S')}] {msg}")


# ================= POST WITH RETRY =================
def post_with_retry(url, data, headers=None):

    delay = INITIAL_DELAY

    for attempt in range(1, MAX_RETRY + 1):

        try:
            res = requests.post(
                url,
                data=data,
                headers=headers,
                timeout=TIMEOUT
            )

            if res.status_code != 200:
                log("WARN", f"Attempt {attempt} → HTTP {res.status_code}")
            else:
                try:
                    response = res.json()
                    status = str(response.get("status", "")).upper()

                    if status in ["OK", "SUCCESS"]:
                        return {
                            "success": True,
                            "response": response
                        }
                    else:
                        log("WARN", f"Attempt {attempt} → REJECTED → {response}")
                except:
                    # Non-JSON but HTTP 200 → treat as success
                    return {
                        "success": True,
                        "response": {}
                    }

        except Exception as e:
            log("ERROR", f"Attempt {attempt} → NETWORK ERROR → {e}")

        if attempt < MAX_RETRY:
            time.sleep(delay)
            delay *= 2  # exponential backoff

    return {
        "success": False,
        "response": None
    }