// 📂 frontend/src/apps/sync-ui/sync-nexus/panels/center/SyncControl.jsx

import { useMemo } from "react";
import { useSyncStore } from "../../state/useSyncStore";
import "./SyncControl.css";

export default function SyncControl() {

  const startSync = useSyncStore(s => s.startSync);

  const status = useSyncStore(s => s.syncStatus);

  const progress = useSyncStore(s => s.progress);

  const table = useSyncStore(s => s.currentTable);

  const store = useSyncStore(s => s.currentStore);

  const syncLogs = useSyncStore(s => s.syncLogs || []);

  const saLogs = useSyncStore(s => s.saLogs || []);

  const totalTables = useMemo(() => {

    const set = new Set();

    [...syncLogs, ...saLogs].forEach(x => {
      if (x.table) {
        set.add(`${x.store_id}-${x.table}`);
      }
    });

    return set.size;

  }, [syncLogs, saLogs]);

  const completedTables = useMemo(() => {

    return [...syncLogs, ...saLogs].filter(
      x => x.status === "COMPLETE"
    ).length;

  }, [syncLogs, saLogs]);

  return (

    <div className="sc-root modern">

      {/* ================= HEADER ================= */}

      <div className="sc-top">

        <div className="sc-head">

          <div className="sc-title-wrap">

            <div className="sc-pulse"></div>

            <div className="sc-title">
              SYNC CONTROL
            </div>

          </div>

          <div className="sc-sub">

            <span className="sc-store">
              {store || "IDLE"}
            </span>

            <span className="sc-sep">|</span>

            <span className="sc-table">
              {table || "WAITING"}
            </span>

          </div>

        </div>

        <div
          className={`sc-status ${
            status === "RUNNING"
              ? "on"
              : "off"
          }`}
        >
          {status || "IDLE"}
        </div>

      </div>

      {/* ================= ACTION ================= */}

      <div className="sc-center">

        <button
          className="sc-action"
          onClick={startSync}
        >
          START SYNC
        </button>

      </div>

      {/* ================= PROGRESS ================= */}

      <div className="sc-progress-wrap">

        <div
          className={`sc-progress-bar ${
            status === "RUNNING"
              ? "active"
              : ""
          }`}
          style={{
            width: `${progress || 0}%`
          }}
        />

      </div>

      {/* ================= METRICS ================= */}

      <div className="sc-stats">

        <div className="sc-stat-box">
          <div className="sc-stat-label">
            PROGRESS
          </div>

          <div className="sc-stat-value">
            {progress || 0}%
          </div>
        </div>

        <div className="sc-stat-box">
          <div className="sc-stat-label">
            TABLES
          </div>

          <div className="sc-stat-value">
            {completedTables}/{totalTables}
          </div>
        </div>

        <div className="sc-stat-box">
          <div className="sc-stat-label">
            STATUS
          </div>

          <div className={`sc-stat-value ${
            status === "RUNNING"
              ? "green"
              : "gray"
          }`}>
            {status || "IDLE"}
          </div>
        </div>

      </div>

    </div>
  );
}