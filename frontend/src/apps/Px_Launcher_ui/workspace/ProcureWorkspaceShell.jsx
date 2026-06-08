
import "./styles/ProcureWorkspaceShell.css";

export default function ProcureWorkspaceShell() {

    const selectedRefresh =
        JSON.parse(
            localStorage.getItem(
                "px_selected_refresh"
            ) || "null"
        );

    return (

        <div className="workspace-shell">

            <div className="workspace-header">

                <div>
                    ProcureX Workspace
                </div>

                <div>

                    Refresh :
                    {

                        selectedRefresh
                        ? ` #${selectedRefresh.refresh_no}`
                        : " N/A"

                    }

                </div>

            </div>

            <div className="workspace-body">

                <div className="supplier-panel">

                    <div className="panel-title">
                        Supplier Queue
                    </div>

                    <div className="panel-body">
                        Supplier queue pending...
                    </div>

                </div>

                <div className="grid-panel">

                    <div className="panel-title">
                        Procurement Grid
                    </div>

                    <div className="panel-body">
                        Grid loading...
                    </div>

                </div>

                <div className="analytics-panel">

                    <div className="panel-title">
                        Analytics
                    </div>

                    <div className="panel-body">
                        Analytics pending...
                    </div>

                </div>

            </div>

            <div className="workspace-footer">

                <div className="detail-panel">

                    <div className="panel-title">
                        Product Details
                    </div>

                    <div className="panel-body">
                        Detail panel pending...
                    </div>

                </div>

            </div>

        </div>

    )

}
