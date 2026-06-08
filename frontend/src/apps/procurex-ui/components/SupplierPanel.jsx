export default function SupplierPanel({
    suppliers = [],
    selectedSupplier,
    onSelectSupplier,
    loading = false
}) {

    if (loading) {

        return (

            <div className="supplier-loading">
                Loading suppliers...
            </div>

        )

    }

    if (!suppliers.length) {

        return (

            <div className="supplier-empty">
                No suppliers found
            </div>

        )

    }

    return (

        <div className="supplier-panel">

            <div className="supplier-header">
                SUPPLIERS
            </div>

            {

                suppliers.map((supplier, index) => (

                    <div
                        key={
                            supplier.suppliercode ||
                            index
                        }

                        className={
                            selectedSupplier?.suppliercode ===
                            supplier.suppliercode

                            ? "supplier-row selected"

                            : "supplier-row"
                        }

                        onClick={() =>
                            onSelectSupplier(
                                supplier
                            )
                        }
                    >

                        <div className="supplier-left">

                            <div className="supplier-name">
                                {supplier.suppliername}
                            </div>

                            <div className="supplier-code">
                                {supplier.suppliercode}
                            </div>

                        </div>

                        <div className="supplier-right">

                            <div className="supplier-count">
                                {supplier.total_products}
                            </div>

                        </div>

                    </div>

                ))

            }

        </div>

    )

}
