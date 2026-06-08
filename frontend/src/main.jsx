import React from "react";

import ReactDOM from "react-dom/client";

function EmptyRoot(){

  return null;
}

ReactDOM.createRoot(
  document.getElementById("root")
).render(

  <React.StrictMode>

    <EmptyRoot />

  </React.StrictMode>
);
