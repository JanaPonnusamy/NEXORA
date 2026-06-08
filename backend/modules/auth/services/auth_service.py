
from database.connection import get_connection

from core.jwt_handler import create_access_token


def login_user(username: str, password: str):

    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute(
        "EXEC sp_user_login ?, ?",
        (username, password)
    )

    row = cursor.fetchone()

    if not row:

        return {
            "success": False,
            "message": "Invalid username or password"
        }

    user = {

        "user_id": row.UserID,

        "username": row.Username,

        "role": row.role_name

    }

    token = create_access_token(user)

    cursor.execute(
        "EXEC sp_user_store_access ?",
        (row.UserID,)
    )

    store_rows = cursor.fetchall()

    stores = []

    for store in store_rows:

        stores.append({

            "StoreCode": store.StoreCode,

            "StoreName": store.StoreName,

            "can_create_cycle":
                bool(store.can_create_cycle),

            "can_create_refresh":
                bool(store.can_create_refresh),

            "can_close_cycle":
                bool(store.can_close_cycle),

            "can_compare":
                bool(store.can_compare),

            "can_export":
                bool(store.can_export),

            "can_view_pending":
                bool(store.can_view_pending)

        })

    return {

        "success": True,

        "message": "Login successful",

        "data": {

            "token": token,

            "user": user,

            "stores": stores

        }

    }
