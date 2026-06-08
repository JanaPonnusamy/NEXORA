// 📂 frontend/src/apps/sync-ui/sync-nexus/panels/metrics/MetricsPanel.jsx

import "./metrics.panel.css";

import { useMemo } from "react";

import { useSyncStore } from "../../state/useSyncStore";

export default function MetricsPanel() {

  const sync =
    useSyncStore(s => s.sync);

  const syncLogs =
    useSyncStore(s => s.syncLogs || []);

  const saLogs =
    useSyncStore(s => s.saLogs || []);

  const chunkLogs =
    useSyncStore(s => s.chunkLogs || []);

  const saChunkLogs =
    useSyncStore(s => s.saChunkLogs || []);

  const status =
    useSyncStore(s => s.syncStatus);

  // =====================================================
  // TOTAL ROWS
  // =====================================================

  const totalRows = useMemo(() => {

    const all = [
      ...syncLogs,
      ...saLogs
    ];

    return all.reduce(
      (sum, x) =>
        sum + (
          Number(x.updated || 0)
        ),
      0
    );

  }, [syncLogs, saLogs]);

  // =====================================================
  // TOTAL DIFF
  // =====================================================

  const totalDiff = useMemo(() => {

    const all = [
      ...syncLogs,
      ...saLogs
    ];

    return all.reduce(
      (sum, x) =>
        sum + (
          Number(x.diff || 0)
        ),
      0
    );

  }, [syncLogs, saLogs]);

  // =====================================================
  // TOTAL CHUNKS
  // =====================================================

  const totalChunks = useMemo(() => {

    return (
      chunkLogs.length +
      saChunkLogs.length
    );

  }, [chunkLogs, saChunkLogs]);

  // =====================================================
  // ACTIVE STORES
  // =====================================================

  const activeStores = useMemo(() => {

    return Object.values(
      sync.perStore || {}
    ).filter(
      x => x.status === "RUNNING"
    ).length;

  }, [sync]);

  // =====================================================
  // COMPLETE STORES
  // =====================================================

  const completedStores = useMemo(() => {

    return Object.values(
      sync.perStore || {}
    ).filter(
      x => x.status === "COMPLETE"
    ).length;

  }, [sync]);

  // =====================================================
  // UI
  // =====================================================

  return (

    <div className="metrics-root">

      {/* ============================================= */}
      {/* CARD */}
      {/* ============================================= */}

      <div className="metric-card">

        <div className="metric-label">
          STATUS
        </div>

        <div
          className={`
            metric-value
            ${status.toLowerCase()}
          `}
        >
          {status}
        </div>

      </div>

      {/* ============================================= */}
      {/* CARD */}
      {/* ============================================= */}

      <div className="metric-card">

        <div className="metric-label">
          ACTIVE STORES
        </div>

        <div className="metric-value cyan">
          {activeStores}
        </div>

      </div>

      {/* ============================================= */}
      {/* CARD */}
      {/* ============================================= */}

      <div className="metric-card">

        <div className="metric-label">
          COMPLETED
        </div>

        <div className="metric-value green">
          {completedStores}
        </div>

      </div>

      {/* ============================================= */}
      {/* CARD */}
      {/* ============================================= */}

      <div className="metric-card">

        <div className="metric-label">
          UPDATED ROWS
        </div>

        <div className="metric-value orange">
          {totalRows}
        </div>

      </div>

      {/* ============================================= */}
      {/* CARD */}
      {/* ============================================= */}

      <div className="metric-card">

        <div className="metric-label">
          TOTAL DIFF
        </div>

        <div className="metric-value pink">
          {totalDiff}
        </div>

      </div>

      {/* ============================================= */}
      {/* CARD */}
      {/* ============================================= */}

      <div className="metric-card">

        <div className="metric-label">
          CHUNKS
        </div>

        <div className="metric-value blue">
          {totalChunks}
        </div>

      </div>

    </div>
  );
}

