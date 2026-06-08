import "./global.css";
import "./styles/base.css";

import React from "react";
import ReactDOM from "react-dom/client";
import Dashboard from "/src/apps/stock-ui/layout/Dashboard";
import { SelectionProvider } from "/src/apps/stock-ui/context/SelectionContext";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element not found");
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <SelectionProvider>
      <Dashboard />
    </SelectionProvider>
  </React.StrictMode>
);