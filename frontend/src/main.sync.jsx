import "./global.css";

import React from "react";
import ReactDOM from "react-dom/client";
import SyncLayout from "/src/apps/sync-ui/sync-nexus/layout/layout.root.jsx";
import { initWS } from "/src/apps/sync-ui/sync-nexus/ws/wsClient";

// 🔥 INIT WS BEFORE RENDER
initWS();

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element not found");
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <SyncLayout />
  </React.StrictMode>
);