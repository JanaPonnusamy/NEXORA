import {
    openWorkspace
} from "../api/sessionApi";

export default function WorkspaceLoader({
    selectedStore,
    selectedCycle,
    selectedRefresh
}) {

    async function handleOpen() {

        try {

            console.log(
                "[OPEN WORKSPACE CLICKED]"
            );

            const token =
                localStorage.getItem(
                    "px_token"
                );

            // =====================================
            // OPTIONAL BACKEND SESSION OPEN
            // =====================================

            try {

                await openWorkspace(
                    {
                        store_id:
                            selectedStore?.StoreCode,

                        cycle_id:
                            selectedCycle?.id,

                        refresh_id:
                            selectedRefresh?.id
                    },
                    token
                );

                console.log(
                    "[BACKEND SESSION OPENED]"
                );

            } catch (backendError) {

                console.error(
                    "[BACKEND OPEN FAILED]",
                    backendError
                );

                // DON'T BLOCK REDIRECT
            }

            // =====================================
            // WORKSPACE CONTEXT
            // =====================================

            const context = {

                store_id:
                    selectedStore?.StoreCode,

                store_name:
                    selectedStore?.StoreName,

                cycle_id:
                    selectedCycle?.id,

                cycle_no:
                    selectedCycle?.cycle_no,

                refresh_id:
                    selectedRefresh?.id,

                refresh_no:
                    selectedRefresh?.refresh_no,

                user:
                    JSON.parse(
                        localStorage.getItem(
                            "px_user"
                        ) || "{}"
                    )
            };

            console.log(
                "[WORKSPACE CONTEXT]",
                context
            );

            localStorage.setItem(
                "px_workspace_context",
                JSON.stringify(context)
            );

            // =====================================
            // REAL REDIRECT
            // =====================================
            alert("REDIRECT START");
            window.location.href =
                "http://localhost:5173/procure.html";

        } catch (err) {

            console.error(
                "[WORKSPACE OPEN ERROR]",
                err
            );

            alert(
                "Workspace open failed"
            );

        }

    }

    return (

        <div className="workspace-action">

            <button
                className="workspace-open-btn"
                disabled={!selectedRefresh}
                onClick={handleOpen}
            >

                {

                    selectedRefresh
                    ? `OPEN REFRESH #${selectedRefresh.refresh_no}`
                    : "SELECT REFRESH"

                }

            </button>

        </div>

    )

}