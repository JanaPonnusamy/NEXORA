
import base64

def encrypt(data: str):
    return base64.b64encode(data.encode()).decode()

def decrypt(data: str):
    return base64.b64decode(data.encode()).decode()
