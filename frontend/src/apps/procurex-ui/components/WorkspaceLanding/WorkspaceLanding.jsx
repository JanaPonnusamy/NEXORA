import "./WorkspaceLanding.css";

export default function WorkspaceLanding({

  stores = [],
  cycles = [],
  refreshes = [],

  selectedStore,
  selectedCycle,
  selectedRefresh,

  onStoreChange,
  onCycleChange,
  onRefreshChange,

  onOpenWorkspace,

  loading = false

}) {

  const refreshClosed =
    selectedRefresh?.status === "CLOSED";

  const refreshActive =
    selectedRefresh?.status === "ACTIVE";

  return (

    <div className="workspace-landing">

      <div className="wl-card">

        <div className="wl-header">

          <div className="wl-logo">
            NX
          </div>

          <div className="wl-title-wrap">

            <div className="wl-title">
              ProcureX
            </div>

            <div className="wl-subtitle">
              Procurement Workspace
            </div>

          </div>

        </div>

        <div className="wl-form">

          <div className="wl-group">

            <label>
              Store
            </label>

            <select
              value={
                selectedStore || ""
              }
              onChange={(e) =>
                onStoreChange?.(
                  e.target.value
                )
              }
            >
              <option value="">
                Select Store
              </option>

              {stores.map((item) => (

                <option
                  key={
                    item.store_id ||
                    item.store_name
                  }
                  value={
                    item.store_name
                  }
                >
                  {item.store_name}
                </option>

              ))}

            </select>

          </div>

          <div className="wl-group">

            <label>
              Cycle
            </label>

            <select
              value={
                selectedCycle || ""
              }
              onChange={(e) =>
                onCycleChange?.(
                  e.target.value
                )
              }
            >
              <option value="">
                Select Cycle
              </option>

              {cycles.map((item) => (

                <option
                  key={
                    item.cycle_id
                  }
                  value={
                    item.cycle_id
                  }
                >
                  {
                    item.cycle_name ||
                    item.cycle_id
                  }
                </option>

              ))}

            </select>

          </div>

          <div className="wl-group">

            <label>
              Refresh
            </label>

            <select
              value={
                selectedRefresh?.refresh_id ||
                ""
              }
              onChange={(e) =>
                onRefreshChange?.(
                  e.target.value
                )
              }
            >
              <option value="">
                Select Refresh
              </option>

              {refreshes.map((item) => (

                <option
                  key={
                    item.refresh_id
                  }
                  value={
                    item.refresh_id
                  }
                >
                  {
                    item.refresh_name ||
                    item.refresh_id
                  }
                </option>

              ))}

            </select>

          </div>

        </div>

        <div className="wl-status-row">

          {

            refreshActive && (

              <div className="wl-status active">

                ACTIVE REFRESH

              </div>

            )

          }

          {

            refreshClosed && (

              <div className="wl-status closed">

                CLOSED REFRESH (READ ONLY)

              </div>

            )

          }

        </div>

        <div className="wl-footer">

          <button
            className="wl-open-btn"
            disabled={
              !selectedStore ||
              !selectedCycle ||
              !selectedRefresh ||
              loading
            }
            onClick={() =>
              onOpenWorkspace?.()
            }
          >

            {

              loading
                ? "Opening..."
                : "Open Workspace"

            }

          </button>

        </div>

      </div>

    </div>
  );
}