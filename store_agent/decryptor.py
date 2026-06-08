
import base64

def decrypt(data):
    # 🔒 replace with real encryption later
    try:
        return base64.b64decode(data).decode()
    except:
        return data
