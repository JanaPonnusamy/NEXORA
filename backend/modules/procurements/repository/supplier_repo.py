import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]

if str(ROOT) not in sys.path:
    sys.path.append(str(ROOT))

from core.db_connection import (
    get_connection
)

def get_supplier_queue(
    refresh_id,
    store_name
):

    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute(

        """

        EXEC nx_sp_GetSupplierQueueByRefresh
            @RefreshId = ?,
            @StoreName = ?

        """,

        (
            refresh_id,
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

    cursor.close()

    conn.close()

    return rows
