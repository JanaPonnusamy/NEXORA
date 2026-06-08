import React from "react";
import ReactDOM from "react-dom/client";

import "./index.css";

import PxLauncherApp
from "./apps/Px_Launcher_ui/PxLauncherApp";

ReactDOM.createRoot(
    document.getElementById("root")
).render(

    <React.StrictMode>

        <PxLauncherApp />

    </React.StrictMode>

);