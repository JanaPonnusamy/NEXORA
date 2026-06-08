import axios from "axios";
import { useSyncStore } from "../state/useSyncStore";
const BASE_URL = "http://localhost:8000";

// ================= START SYNC =================
export const startSync = async (storeIds, table) => {
  try {

    const payload = {
      stores: storeIds.map(s => ({ store_id: s })),
      table: table
    };

    console.log("🚀 SYNC START PAYLOAD:", payload);

    const res = await fetch(`${BASE_URL}/sync/start`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    console.log("🔥 SYNC RESPONSE:", data);

    return data;

  } catch (e) {
    console.error("❌ SYNC START ERROR:", e);
    return null;
  }
};


// ================= DASHBOARD =================
export const fetchDashboard = async () => {
  try {
    const res = await fetch(`${BASE_URL}/sync/status`);

    const data = await res.json();

    const summary = data.summary || {};

    const logs = (data.tasks || []).map((t, i) => ({
      id: i,
      store: t.store_id || "-",
      table: t.table || "-",
      status: t.status || "-",
      time: t.created_at || "-"
    }));

    return { summary, logs };

  } catch (e) {
    console.error("[DASHBOARD ERROR]", e);
    return { summary: {}, logs: [] };
  }
};

export async function loadStoreStatus() {
  const res = await axios.get("/sync/store-status");

  console.log("STORE STATUS API:", res.data); // 🔍 debug

  useSyncStore.getState().setStoreStatus(res.data);
}