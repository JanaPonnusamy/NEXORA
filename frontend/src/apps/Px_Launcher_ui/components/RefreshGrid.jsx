
export default function RefreshGrid({
    refreshes = [],
    loading = false,
    selectedRefresh,
    onSelectRefresh
}) {

    if (loading) {
        return (
            <div className="grid-loading">
                Loading refreshes...
            </div>
        )
    }

    return (

        <div className="px-grid">

            <div className="px-grid-header">
                <div>ID</div>
                <div>Refresh</div>
                <div>Status</div>
                <div>Products</div>
                <div>Days</div>
            </div>

            {
                refreshes.map((refresh) => (

                    <div
                        key={refresh.id}
                        className={
                            selectedRefresh?.id === refresh.id
                            ? "px-grid-row selected"
                            : "px-grid-row"
                        }
                        onClick={() =>
                            onSelectRefresh(refresh)
                        }
                    >

                        <div>{refresh.id}</div>

                        <div>#{refresh.refresh_no}</div>

                        <div>
                            <span
                                className={
                                    refresh.refresh_status === "ACTIVE"
                                    ? "status-active"
                                    : "status-processing"
                                }
                            >
                                {refresh.refresh_status}
                            </span>
                        </div>

                        <div>{refresh.generated_product_count}</div>

                        <div>
                            {refresh.min_days}
                            {" - "}
                            {refresh.max_days}
                        </div>

                    </div>

                ))
            }

        </div>

    )

}
