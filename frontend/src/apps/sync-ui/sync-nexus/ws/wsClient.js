import { useSyncStore } from "../state/useSyncStore";

let ws = null;
let reconnectTimer = null;

/* =========================
   NORMALIZERS
========================= */
function resolveStoreId(msg) {
  const id =
    msg.store_id ||
    msg.store ||
    msg.storeCode ||
    msg.StoreCode ||
    msg.id;

  return id ? String(id).toUpperCase() : null;
}

function resolveOnline(msg) {
  const s = msg.status ?? msg.online;

  if (typeof s === "boolean") return s;

  if (typeof s === "string") {
    const v = s.toLowerCase();
    return v === "online" || v === "1" || v === "true";
  }

  if (typeof s === "number") return s === 1;

  return false;
}

/* =========================
   WS INIT
========================= */
export function initWS() {
  if (ws) return;

  console.log("🔌 WS CONNECTING...");

  ws = new WebSocket("ws://127.0.0.1:8000/ws/sync");

  ws.onopen = () => {
    console.log("🟢 WS CONNECTED");
  };

  ws.onmessage = (e) => {
    try {
      const msg = JSON.parse(e.data);
      const store = useSyncStore.getState();

      const type = msg.type;
      const data = msg.data || msg;
      const storeId = resolveStoreId(data);

      console.log("📡 WS:", type, data);

      /* =========================
         🔥 LOG STREAMS
      ========================= */
      if (type === "sync_log") {

        if (data.source === "SA") {
          store.addLog("sa_log", data);
        } else {
          store.addLog("sync_log", data);
        }
      }

      if (type === "chunk_log") {

        if (data.source === "SA") {
          store.addLog("sa_chunk", data);
        } else {
          store.addLog("chunk_log", data);
        }
      }

      if (type === "hash_log") {
        store.addLog("hash_log", data);
      }
      /* =========================
         HEARTBEAT
      ========================= */
      if (type === "heartbeat") {
        if (storeId) {
          store.updateStoreStatus(storeId, resolveOnline(data));
        }
        return;
      }

      /* =========================
         STORE STATUS
      ========================= */
      if (type === "store_status") {
        if (storeId) {
          store.updateStoreStatus(storeId, resolveOnline(data));
        }
        return;
      }

      /* =========================
         BULK OFFLINE
      ========================= */
      if (type === "store_bulk_offline") {
        const list = (data.stores || []).map((id) => ({
          store_id: id,
          status: "offline"
        }));

        store.setStoreStatus(list);
        return;
      }

      /* =========================
         SYNC START
      ========================= */
      if (type === "sync_start") {
        store.setStatus("RUNNING");
        return;
      }

      /* =========================
         🔥 GLOBAL PROGRESS (FIXED)
      ========================= */
      if (type === "sync_progress") {
        store.updateProgress({
          progress: data.progress,
          table: data.table,
          store_id: data.store_id
        });
        return;
      }

      /* =========================
         SYNC COMPLETE
      ========================= */
      if (type === "sync_complete") {
        store.setStatus("DONE");
        return;
      }

      console.warn("⚠️ UNKNOWN WS TYPE:", type, msg);

    } catch (err) {
      console.error("❌ WS PARSE ERROR:", err, e.data);
    }
  };

  ws.onerror = (err) => {
    console.error("❌ WS ERROR:", err);
  };

  ws.onclose = () => {
    console.warn("🔴 WS DISCONNECTED");

    ws = null;

    if (!reconnectTimer) {
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        initWS();
      }, 2000);
    }
  };
}