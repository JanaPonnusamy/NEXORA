from modules.procurements.repository.sp_executor import SPExecutor


class AuthRepository:

    @staticmethod
    def validate_user(
        username,
        password
    ):

        return SPExecutor.execute_fetch_one(
            "sp_user_login",
            (
                username,
                password
            )
        )

    @staticmethod
    def get_user_store_access(user_id):

        return SPExecutor.execute_fetch_all(
            "sp_user_store_access",
            (
                user_id,
            )
        )