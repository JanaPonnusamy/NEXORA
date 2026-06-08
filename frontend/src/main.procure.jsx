import React from "react";

import ReactDOM from "react-dom/client";

import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";

// ========================================
// AG GRID v35 MODULE REGISTRATION FIX
// ========================================

ModuleRegistry.registerModules([
  AllCommunityModule,
]);

import ProcureApp from "./apps/procurex-ui/ProcureApp.jsx";

import "./styles/procure.global.css";

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <ProcureApp />
  </React.StrictMode>
);