import "./apps/procurex-ui/styles/procure.root.css";

import React from "react";
import ReactDOM from "react-dom/client";

import ProcureApp
from "./apps/procurex-ui/ProcureApp";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element not found");
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <ProcureApp />
  </React.StrictMode>
);