import React from "react";
import ReactDOM from "react-dom/client";

import CycleApp from "./apps/cycle-ui/CycleApp";

import "./global.css";

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <CycleApp />
  </React.StrictMode>
);