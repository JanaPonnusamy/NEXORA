// 📂 frontend/src/apps/sync-ui/sync-nexus/panels/command/StoreRow.jsx

import "./StoreRow.css";

import { useMemo } from "react";

import { useSyncStore } from "../../state/useSyncStore";

export default function StoreRow({ store }) {

  const selectedStores =
    useSyncStore(s => s.selectedStores);

  const toggleStore =
    useSyncStore(s => s.toggleStoreSelection);

  const perStore =
    useSyncStore(s => s.sync.perStore || {});

  const syncLogs =
    useSyncStore(s => s.syncLogs || []);

  const saLogs =
    useSyncStore(s => s.saLogs || []);

  const storeId =
    store.store_id;

  const storeName =
    store.store_name || storeId;

  const online =
    !!store.online;

  const selected =
    !!selectedStores[storeId];

  // =====================================================
  // FIND LATEST LOG
  // =====================================================

  const latestLog = useMemo(() => {

    const all = [
      ...syncLogs,
      ...saLogs
    ];

    return all
      .filter(x => x.store_id === storeId)
      .sort((a, b) => {

        const ta =
          a.timestamp || "";

        const tb =
          b.timestamp || "";

        return tb.localeCompare(ta);

      })[0];

  }, [syncLogs, saLogs, storeId]);

  // =====================================================
  // STORE PROGRESS
  // =====================================================

  const progress =
    perStore[storeId] || {
      done: 0,
      total: 100
    };

  const percent =
    progress.total > 0
      ? Math.min(
          100,
          Math.round(
            (progress.done / progress.total) * 100
          )
        )
      : 0;

  // =====================================================
  // ACTIVE STATE
  // =====================================================

  const status =
    latestLog?.status || "IDLE";

  const active =
    status === "RUNNING";

  // =====================================================
  // TABLE / LAST SYNC
  // =====================================================

  const currentTable =
    latestLog?.table || "WAITING";

  const timestamp =
    latestLog?.timestamp || "--:--:--";

  const completed =
    status === "COMPLETE";

  // =====================================================
  // CLICK
  // =====================================================

  const toggle = (e) => {

    e.stopPropagation();

    if (!online) return;

    toggleStore(storeId);
  };

  // =====================================================
  // UI
  // =====================================================

  return (

    <div
      className={`
        sr-card
        ${selected ? "selected" : ""}
        ${!online ? "offline" : ""}
        ${active ? "active" : ""}
      `}
      onClick={toggle}
    >

      {/* ================================================= */}
      {/* TOP */}
      {/* ================================================= */}

      <div className="sr-top">

        <div className="sr-left">

          <input
            type="checkbox"
            checked={selected}
            onChange={toggle}
            disabled={!online}
          />

          <div
            className={`sr-dot ${
              online ? "on" : "off"
            }`}
          />

          <div className="sr-name">
            {storeName}
          </div>

        </div>

        <div className="sr-percent">
          {percent}%
        </div>

      </div>

      {/* ================================================= */}
      {/* TABLE / LAST SYNC */}
      {/* ================================================= */}

      <div className="sr-table-row">

        {!completed ? (

          <div className="sr-table">
            {currentTable}
          </div>

        ) : (

          <div className="sr-last-sync">

            Last Sync :
            {" "}
            {timestamp}

          </div>

        )}

        <div className="sr-time">
          {timestamp}
        </div>

      </div>

      {/* ================================================= */}
      {/* PROGRESS */}
      {/* ================================================= */}

      <div className="sr-progress-wrap">

        <div
          className={`
            sr-progress-bar
            ${active ? "running" : ""}
          `}
          style={{
            width: `${percent}%`
          }}
        />

      </div>

      {/* ================================================= */}
      {/* STATUS */}
      {/* ================================================= */}

      <div className="sr-status">

        <div
          className={`
            sr-state
            ${status.toLowerCase()}
          `}
        >
          {status}
        </div>

        <div className="sr-time">
          {timestamp}
        </div>

      </div>

    </div>
  );
}

