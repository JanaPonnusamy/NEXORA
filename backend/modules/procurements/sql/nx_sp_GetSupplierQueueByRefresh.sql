
ALTER PROCEDURE nx_sp_GetSupplierQueueByRefresh
(
    @RefreshId INT,
    @StoreName NVARCHAR(50)
)
AS
BEGIN

    SET NOCOUNT ON;

    WITH SupplierHistory AS
    (

        SELECT

            ovi.product_code,

            pt.suppliercode,

            pt.suppliername,

            COUNT(*) AS purchase_count,

            MAX(pt.grndate)
                AS last_purchase_date,

            ROW_NUMBER() OVER
            (
                PARTITION BY
                    ovi.product_code

                ORDER BY

                    COUNT(*) DESC,
                    MAX(pt.grndate) DESC

            ) AS supplier_rank

        FROM order_virtual_items ovi

        INNER JOIN purchasetrans pt
            ON pt.ProductCode =
               ovi.product_code

           AND pt.StoreName =
               ovi.StoreName

        WHERE

            ovi.refresh_id =
                @RefreshId

            AND ovi.StoreName =
                @StoreName

            AND ISNULL(
                pt.suppliercode,
                ''
            ) <> ''

        GROUP BY

            ovi.product_code,
            pt.suppliercode,
            pt.suppliername

    ),

    TopSuppliers AS
    (

        SELECT *
        FROM SupplierHistory
        WHERE supplier_rank <= 3

    )

    SELECT

        ts.suppliercode,

        ts.suppliername,

        COUNT(
            DISTINCT ts.product_code
        ) AS total_products,

        ROUND(
            SUM(
                ISNULL(
                    ovi.final_required_qty,
                    0
                )
            ),
            0
        ) AS total_required_qty

    FROM TopSuppliers ts

    INNER JOIN order_virtual_items ovi
        ON ovi.product_code =
           ts.product_code

       AND ovi.refresh_id =
           @RefreshId

       AND ovi.StoreName =
           @StoreName

    GROUP BY

        ts.suppliercode,
        ts.suppliername

    ORDER BY
        total_products DESC;

END
GO
