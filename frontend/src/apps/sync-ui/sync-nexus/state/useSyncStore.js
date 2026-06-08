// 📂 frontend/src/apps/sync-ui/sync-nexus/state/useSyncStore.js

import { create } from "zustand";

const LIMIT = 300;

const STORE_COLORS = {
  NMA: "#00e5ff",
  NMC: "#00ff88",
  NMG: "#ff9800",
  NMS: "#ff4fd8",
  NMW: "#b388ff"
};

export const useSyncStore = create((set, get) => ({

  // =====================================================
  // ROOT DATA
  // =====================================================

  domains: [],
  stores: [],

  selectedStores: {},

  // =====================================================
  // LOG STREAMS
  // =====================================================

  syncLogs: [],
  saLogs: [],

  chunkLogs: [],
  saChunkLogs: [],

  hashLogs: [],

  // =====================================================
  // LIVE ENGINE STATE
  // =====================================================

  syncStatus: "IDLE",

  currentTable: "",
  currentStore: "",

  progress: 0,

  startedAt: null,
  completedAt: null,

  // =====================================================
  // STORE STATUS
  // =====================================================

  storeStatus: {},

  // =====================================================
  // STORE COLORS
  // =====================================================

  storeColors: STORE_COLORS,

  // =====================================================
  // SYNC ENGINE
  // =====================================================

  sync: {

    running: false,

    totalStores: 0,
    completedStores: 0,
    failedStores: 0,

    totalTables: 0,
    completedTables: 0,

    activeStores: {},

    perStore: {}
  },

  // =====================================================
  // SET DOMAINS
  // =====================================================

  setDomains: (data) =>

    set({
      domains:
        Array.isArray(data)
          ? data
          : []
    }),

  // =====================================================
  // SET STORES
  // =====================================================

  setStores: (data) =>

    set({
      stores:
        Array.isArray(data)
          ? data
          : []
    }),

  // =====================================================
  // STORE ONLINE STATUS
  // =====================================================

  updateStoreStatus: (store_id, data) =>

    set((state) => {

      const id =
        String(store_id).toUpperCase();

      const online =
        typeof data === "boolean"
          ? data
          : (
              data?.online === true ||
              data?.status === "online"
            );

      return {
        storeStatus: {
          ...state.storeStatus,
          [id]: online
        }
      };
    }),

  // =====================================================
  // BULK STATUS
  // =====================================================

  setStoreStatus: (list) =>

    set(() => {

      const map = {};

      list.forEach((s) => {

        const id = String(
          s.store_id || s.StoreCode
        ).toUpperCase();

        map[id] =
          s.online === true ||
          s.status === "online";
      });

      return {
        storeStatus: map
      };
    }),

  // =====================================================
  // STORE SELECT
  // =====================================================

  toggleStoreSelection: (id) =>

    set((state) => {

      const updated = {
        ...state.selectedStores
      };

      if (updated[id]) {
        delete updated[id];
      } else {
        updated[id] = true;
      }

      return {
        selectedStores: updated
      };
    }),

  // =====================================================
  // START SYNC
  // =====================================================

  startSync: async () => {

    const { selectedStores } = get();

    const ids =
      Object.keys(selectedStores);

    if (!ids.length) return;

    const perStore = {};

    ids.forEach((id) => {

      perStore[id] = {

        done: 0,
        total: 100,

        status: "RUNNING",

        currentTable: "",

        lastSync: null,

        updated: 0,
        diff: 0,

        color:
          STORE_COLORS[id] ||
          "#00ffd0"
      };
    });

    set({

      // RESET LOGS
      syncLogs: [],
      saLogs: [],

      chunkLogs: [],
      saChunkLogs: [],

      hashLogs: [],

      // ROOT
      syncStatus: "RUNNING",

      progress: 0,

      currentStore: "",
      currentTable: "",

      startedAt:
        new Date().toISOString(),

      completedAt: null,

      // ENGINE
      sync: {

        running: true,

        totalStores:
          ids.length,

        completedStores: 0,
        failedStores: 0,

        totalTables: 0,
        completedTables: 0,

        activeStores:
          Object.fromEntries(
            ids.map(x => [x, true])
          ),

        perStore
      }

    });

    try {

      const payload = {

        stores:
          ids.map(id => ({
            store_id: id
          })),

        table: "ALL"
      };

      const res = await fetch(
        "http://127.0.0.1:8000/sync/start",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json"
          },

          body:
            JSON.stringify(payload)
        }
      );

      if (!res.ok) {
        throw new Error("Sync failed");
      }

    } catch (e) {

      console.error(
        "❌ START SYNC ERROR",
        e
      );

      set((state) => ({

        syncStatus: "ERROR",

        sync: {
          ...state.sync,
          running: false
        }

      }));
    }
  },

  // =====================================================
  // ADD LOG
  // =====================================================

  addLog: (type, data) => {

    set((state) => {

      // =================================================
      // HELPERS
      // =================================================

      const mergeLogs = (list) => {

        const logs = [...list];

        const idx = logs.findIndex(
          x =>
            x.store_id === data.store_id &&
            x.table === data.table
        );

        if (idx >= 0) {

          logs[idx] = {
            ...logs[idx],
            ...data
          };

          return logs;
        }

        return [
          data,
          ...logs
        ].slice(0, LIMIT);
      };

      // =================================================
      // CURRENT
      // =================================================

      let syncLogs =
        state.syncLogs;

      let saLogs =
        state.saLogs;

      let chunkLogs =
        state.chunkLogs;

      let saChunkLogs =
        state.saChunkLogs;

      let hashLogs =
        state.hashLogs;

      // =================================================
      // APPLY
      // =================================================

      if (type === "sync_log") {
        syncLogs =
          mergeLogs(syncLogs);
      }

      if (type === "sa_log") {
        saLogs =
          mergeLogs(saLogs);
      }

      if (type === "chunk_log") {
        chunkLogs =
          mergeLogs(chunkLogs);
      }

      if (type === "sa_chunk") {
        saChunkLogs =
          mergeLogs(saChunkLogs);
      }

      if (type === "hash_log") {
        hashLogs =
          mergeLogs(hashLogs);
      }

      // =================================================
      // ACTIVE
      // =================================================

      const runningLog =
        [...syncLogs, ...saLogs]
          .find(
            x =>
              x.status === "RUNNING"
          );

      // =================================================
      // PER STORE
      // =================================================

      const perStore = {
        ...state.sync.perStore
      };

      if (data.store_id) {

        const store =
          perStore[data.store_id] || {

            done: 0,
            total: 100,

            status: "RUNNING",

            currentTable: "",

            lastSync: null,

            updated: 0,
            diff: 0
          };

        store.currentTable =
          data.table ||
          store.currentTable;

        store.updated =
          data.updated ??
          store.updated;

        store.diff =
          data.diff ??
          store.diff;

        store.status =
          data.status ||
          store.status;

        if (
          data.status === "COMPLETE"
        ) {

          store.done =
            Math.min(
              100,
              store.done + 12
            );

          store.lastSync =
            data.timestamp ||
            new Date()
              .toLocaleTimeString();

        }

        perStore[data.store_id] =
          store;
      }

      // =================================================
      // GLOBAL PROGRESS
      // =================================================

      const completedStores =
        Object.values(perStore)
          .filter(
            x =>
              x.done >= 100
          ).length;

      const totalStores =
        Object.keys(perStore)
          .length || 1;

      const progress =
        Math.round(
          (
            completedStores /
            totalStores
          ) * 100
        );

      // =================================================
      // FINAL STATUS
      // =================================================

      let syncStatus = "RUNNING";

      if (progress >= 100) {
        syncStatus = "COMPLETE";
      }

      // =================================================
      // RETURN
      // =================================================

      return {

        syncLogs,
        saLogs,

        chunkLogs,
        saChunkLogs,

        hashLogs,

        progress,

        syncStatus,

        currentTable:
          runningLog?.table ||
          state.currentTable,

        currentStore:
          runningLog?.store_id ||
          state.currentStore,

        completedAt:
          syncStatus === "COMPLETE"
            ? new Date().toISOString()
            : null,

        sync: {

          ...state.sync,

          running:
            syncStatus === "RUNNING",

          completedStores,

          totalStores,

          perStore
        }
      };
    });
  },

  // =====================================================
  // STOP
  // =====================================================

  stopSync: () =>

    set((state) => ({

      syncStatus: "IDLE",

      progress: 0,

      currentTable: "",
      currentStore: "",

      sync: {
        ...state.sync,
        running: false
      }

    }))

}));

