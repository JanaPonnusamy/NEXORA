// 📂 components/StatusBar.jsx

import { useSyncStore } from "../state/useSyncStore";

export default function StatusBar() {
  const status = useSyncStore(s => s.syncStatus);

  return (
    <div style={{ fontSize: "12px" }}>
      Status: {status}
    </div>
  );
}