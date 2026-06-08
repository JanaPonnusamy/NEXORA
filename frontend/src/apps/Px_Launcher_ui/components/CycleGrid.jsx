
export default function CycleGrid({
    cycles = [],
    loading = false,
    selectedCycle,
    onSelectCycle
}) {

    if (loading) {
        return (
            <div className="grid-loading">
                Loading cycles...
            </div>
        )
    }

    return (

        <div className="px-grid">

            <div className="px-grid-header">
                <div>ID</div>
                <div>Cycle</div>
                <div>Status</div>
                <div>Store</div>
                <div>Refresh</div>
            </div>

            {
                cycles.map((cycle) => (

                    <div
                        key={cycle.id}
                        className={
                            selectedCycle?.id === cycle.id
                            ? "px-grid-row selected"
                            : "px-grid-row"
                        }
                        onClick={() =>
                            onSelectCycle(cycle)
                        }
                    >

                        <div>{cycle.id}</div>

                        <div>#{cycle.cycle_no}</div>

                        <div>
                            <span
                                className={
                                    cycle.cycle_status === "ACTIVE"
                                    ? "status-active"
                                    : "status-closed"
                                }
                            >
                                {cycle.cycle_status}
                            </span>
                        </div>

                        <div>{cycle.StoreName}</div>

                        <div>{cycle.live_refresh_count}</div>

                    </div>

                ))
            }

        </div>

    )

}
