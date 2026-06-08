from modules.procurements.repository.auth_repo import (
    AuthRepository
)

from modules.procurements.auth.jwt_handler import (
    create_access_token
)


class AuthService:

    @staticmethod
    def login(request):

        result = AuthRepository.validate_user(
            request.username,
            request.password
        )

        if not result["success"]:
            return result

        user = result.get("data")

        if not user:
            return {
                "success": False,
                "message": "Invalid username or password"
            }

        token = create_access_token({
            "user_id": user["UserID"],
            "username": user["Username"],
            "role": user["role_name"]
        })

        # =====================================================
        # LOAD STORE ACCESS
        # =====================================================

        stores_result = (
            AuthRepository.get_user_store_access(
                user["UserID"]
            )
        )

        stores = []

        if stores_result["success"]:

            for store in stores_result["data"]:

                stores.append({

                    "StoreCode":
                        store["StoreCode"],

                    "StoreName":
                        store["StoreName"],

                    "can_create_cycle":
                        bool(
                            store.get(
                                "can_create_cycle",
                                0
                            )
                        ),

                    "can_create_refresh":
                        bool(
                            store.get(
                                "can_create_refresh",
                                0
                            )
                        ),

                    "can_close_cycle":
                        bool(
                            store.get(
                                "can_close_cycle",
                                0
                            )
                        ),

                    "can_compare":
                        bool(
                            store.get(
                                "can_compare",
                                0
                            )
                        ),

                    "can_export":
                        bool(
                            store.get(
                                "can_export",
                                0
                            )
                        ),

                    "can_view_pending":
                        bool(
                            store.get(
                                "can_view_pending",
                                0
                            )
                        )

                })

        return {

            "success": True,

            "message": "Login successful",

            "data": {

                "token": token,

                "user": {
                    "user_id": user["UserID"],
                    "username": user["Username"],
                    "role": user["role_name"]
                },

                "stores": stores

            }
        }