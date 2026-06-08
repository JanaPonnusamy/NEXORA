// 📂 frontend/src/apps/sync-ui/sync-nexus/components/LiveLogs.jsx

import "./LiveLogs.css";

export default function LiveLogs({
  logs = []
}) {

  const rows = [...logs]
    .filter(Boolean)
    .sort((a, b) => {

      const ta =
        a.timestamp || "";

      const tb =
        b.timestamp || "";

      return tb.localeCompare(ta);
    });

  // =====================================================
  // EMPTY
  // =====================================================

  if (!rows.length) {

    return (

      <div className="logs-empty">
        Waiting for realtime sync logs...
      </div>

    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (

    <div className="logs-root">

      {rows.map((log, i) => {

        const store =
          String(
            log.store_id || "-"
          ).toLowerCase();

        const status =
          String(
            log.status || "IDLE"
          ).toLowerCase();

        return (

          <div
            key={`${store}-${log.table}-${i}`}
            className={`
              log-row
              ${status}
            `}
          >

            {/* ========================================= */}
            {/* TIME */}
            {/* ========================================= */}

            <div className="log-time">

              {log.timestamp || "--:--:--"}

            </div>

            {/* ========================================= */}
            {/* STORE */}
            {/* ========================================= */}

            <div
              className={`
                log-store
                ${store}
              `}
            >

              {log.store_id || "-"}

            </div>

            {/* ========================================= */}
            {/* TABLE */}
            {/* ========================================= */}

            <div className="log-table">

              {log.table || "-"}

            </div>

            {/* ========================================= */}
            {/* STATUS */}
            {/* ========================================= */}

            <div
              className={`
                log-status
                ${status}
              `}
            >

              {log.status || "IDLE"}

            </div>

            {/* ========================================= */}
            {/* DIFF */}
            {/* ========================================= */}

            <div
              className="
                log-box
                log-diff
              "
            >

              D:
              {" "}
              {log.diff ?? 0}

            </div>

            {/* ========================================= */}
            {/* UPDATED */}
            {/* ========================================= */}

            <div
              className="
                log-box
                log-update
              "
            >

              U:
              {" "}
              {log.updated ?? 0}

            </div>

            {/* ========================================= */}
            {/* CHUNK */}
            {/* ========================================= */}

            <div
              className="
                log-box
                log-chunk
              "
            >

              {log.chunk_no != null
                ? `C ${log.chunk_no}/${log.total_chunks || 1}`
                : "—"}

            </div>

          </div>
        );
      })}

    </div>
  );
}

