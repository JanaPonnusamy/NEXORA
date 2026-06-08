
import sys

from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]

if str(ROOT) not in sys.path:
    sys.path.append(str(ROOT))

from core.db_connection import (
    get_connection
)

def get_supplier_products(

    refresh_id,
    supplier_code,
    store_name

):

    conn = None
    cursor = None

    try:

        conn = get_connection()

        cursor = conn.cursor()

        cursor.execute(

            """

            EXEC nx_sp_GetProductsBySupplier
                @RefreshId = ?,
                @SupplierCode = ?,
                @StoreName = ?

            """,

            (
                refresh_id,
                supplier_code,
                store_name
            )

        )

        columns = [

            column[0]
            for column in cursor.description

        ]

        rows = []

        for row in cursor.fetchall():

            rows.append(

                dict(
                    zip(
                        columns,
                        row
                    )
                )

            )

        return rows

    except Exception as error:

        print("")
        print("===================================")
        print("DATABASE PRODUCT ERROR")
        print("===================================")
        print(str(error))

        raise error

    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()
