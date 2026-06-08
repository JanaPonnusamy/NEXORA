
import "./layout.root.css";

import SyncControl from "../panels/center/SyncControl.jsx";

import CommandPost from "../panels/command/CommandPost.jsx";

import LogsPanel from "../panels/logs/logs.panel.jsx";

import MetricsPanel from "../panels/metrics/metrics.panel.jsx";

import { useSyncStore } from "../state/useSyncStore";

export default function SyncLayout() {

  const syncLogs =
    useSyncStore(s => s.syncLogs);

  const saLogs =
    useSyncStore(s => s.saLogs);

  const chunkLogs =
    useSyncStore(s => s.chunkLogs);

  const saChunkLogs =
    useSyncStore(s => s.saChunkLogs);

  const hashLogs =
    useSyncStore(s => s.hashLogs);

  const status =
    useSyncStore(s => s.syncStatus);

  return (

    <div className="sync-layout">

      {/* ================================================= */}
      {/* TOP */}
      {/* ================================================= */}

      <div className="topbar">

        <div className="brand">
          Nexora Sync
        </div>

        <div className="top-right">

          <div className="role-pill">
            ACTIVE ROLE: ADMIN
          </div>

          <button className="logout-btn">
            Logout
          </button>

        </div>

      </div>

      {/* ================================================= */}
      {/* MAIN */}
      {/* ================================================= */}

      <div className="middle">

        {/* ================================================= */}
        {/* LEFT */}
        {/* ================================================= */}

        <div className="left">

          {/* COMMAND POST */}
          <div className="panel">

            <div className="panel-title">
              COMMAND CENTER
            </div>

            <div className="panel-content">
              <CommandPost />
            </div>

          </div>

          {/* METRICS */}
          <div className="panel">

            <div className="panel-title">
              LIVE METRICS
            </div>

            <div className="panel-content">
              <MetricsPanel />
            </div>

          </div>

        </div>

        {/* ================================================= */}
        {/* CENTER */}
        {/* ================================================= */}

        <div className="center">

          {/* SYNC CONTROL */}
          <div className="panel">

            <div className="panel-content">
              <SyncControl />
            </div>

          </div>

          {/* TABLE FLOW */}
          <div className="row-split">

            <div className="panel">

              <div className="panel-title">
                HO TABLE FLOW
              </div>

              <div className="panel-content">
                <LogsPanel logs={syncLogs} />
              </div>

            </div>

            <div className="panel">

              <div className="panel-title">
                SA TABLE FLOW
              </div>

              <div className="panel-content">
                <LogsPanel logs={saLogs} />
              </div>

            </div>

          </div>

          {/* CHUNKS */}
          <div className="row-split">

            <div className="panel">

              <div className="panel-title">
                HO CHUNKS
              </div>

              <div className="panel-content">
                <LogsPanel logs={chunkLogs} />
              </div>

            </div>

            <div className="panel">

              <div className="panel-title">
                SA CHUNKS
              </div>

              <div className="panel-content">
                <LogsPanel logs={saChunkLogs} />
              </div>

            </div>

          </div>

          {/* HASH ENGINE */}
          <div className="panel">

            <div className="panel-title">
              HASH ENGINE
            </div>

            <div className="panel-content">
              <LogsPanel logs={hashLogs} />
            </div>

          </div>

        </div>

        {/* ================================================= */}
        {/* RIGHT */}
        {/* ================================================= */}

        <div className="right">

          <div className="panel">

            <div className="panel-title">
              SYSTEM STATUS
            </div>

            <div className="panel-content panel-scroll">

              <div className="sys-box">
                STATUS : {status}
              </div>

            </div>

          </div>

          <div className="panel">

            <div className="panel-title">
              ACTIVE STORES
            </div>

            <div className="panel-content panel-scroll">

              <div className="sys-box">
                LIVE STORE MONITOR
              </div>

            </div>

          </div>

          <div className="panel">

            <div className="panel-title">
              ENGINE
            </div>

            <div className="panel-content panel-scroll">

              <div className="sys-box">
                REALTIME SYNC ENGINE
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ================================================= */}
      {/* FOOTER */}
      {/* ================================================= */}

      <div className="footer">

        Status:
        {" "}
        {status}

      </div>

    </div>
  );
}

