import logging
import pyodbc

from D_NEXORA_core.db_connection import get_connection

logger = logging.getLogger(__name__)


class SPExecutor:

    # =====================================================
    # NON QUERY
    # =====================================================

    @staticmethod
    def execute_non_query(
        sp_name: str,
        params: tuple = ()
    ):

        conn = None

        try:

            conn = get_connection()

            cursor = conn.cursor()

            placeholders = ",".join(
                ["?"] * len(params)
            )

            sql = f"EXEC {sp_name} {placeholders}"

            logger.info(
                f"EXECUTING NON QUERY SP : {sp_name}"
            )

            cursor.execute(sql, params)

            conn.commit()

            return {
                "success": True,
                "message": "SP executed successfully"
            }

        except Exception as e:

            if conn:
                conn.rollback()

            logger.exception(
                f"SP NON QUERY FAILED : {sp_name}"
            )

            return {
                "success": False,
                "message": str(e)
            }

        finally:

            if conn:
                conn.close()

    # =====================================================
    # FETCH ALL
    # =====================================================

    @staticmethod
    def execute_fetch_all(
        sp_name: str,
        params: tuple = ()
    ):

        conn = None

        try:

            conn = get_connection()

            cursor = conn.cursor()

            placeholders = ",".join(
                ["?"] * len(params)
            )

            sql = f"EXEC {sp_name} {placeholders}"

            logger.info(
                f"EXECUTING FETCH ALL SP : {sp_name}"
            )

            cursor.execute(sql, params)

            columns = [
                column[0]
                for column in cursor.description
            ]

            rows = cursor.fetchall()

            result = []

            for row in rows:

                result.append(
                    dict(zip(columns, row))
                )

            return {
                "success": True,
                "data": result
            }

        except Exception as e:

            logger.exception(
                f"SP FETCH ALL FAILED : {sp_name}"
            )

            return {
                "success": False,
                "message": str(e)
            }

        finally:

            if conn:
                conn.close()

    # =====================================================
    # FETCH ONE
    # =====================================================

    @staticmethod
    def execute_fetch_one(
        sp_name: str,
        params: tuple = (),
        commit: bool = False
    ):

        conn = None

        try:

            conn = get_connection()

            cursor = conn.cursor()

            placeholders = ",".join(
                ["?"] * len(params)
            )

            sql = f"EXEC {sp_name} {placeholders}"

            logger.info(
                f"EXECUTING FETCH ONE SP : {sp_name}"
            )

            cursor.execute(sql, params)

            columns = [
                column[0]
                for column in cursor.description
            ]

            row = cursor.fetchone()

            if commit:
                conn.commit()

            if not row:

                return {
                    "success": True,
                    "data": None
                }

            result = dict(zip(columns, row))

            return {
                "success": True,
                "data": result
            }

        except Exception as e:

            if conn and commit:
                conn.rollback()

            logger.exception(
                f"SP FETCH ONE FAILED : {sp_name}"
            )

            return {
                "success": False,
                "message": str(e)
            }

        finally:

            if conn:
                conn.close()