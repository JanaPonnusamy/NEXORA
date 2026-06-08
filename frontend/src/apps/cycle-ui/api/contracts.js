
export const API_ENDPOINTS = {
  LOGIN: "/auth/login",
  USER_STORES: "/auth/stores/:userId",
  USER_PERMISSIONS: "/auth/permissions/:userId",
  ACTIVE_CYCLE: "/cycle/active/:storeName",
  CREATE_CYCLE: "/cycle/create",
  REFRESH_LIST: "/refresh/list/:cycleId",
  CREATE_REFRESH: "/refresh/create",
  CLOSE_REFRESH: "/refresh/close",
  REBUILD_REFRESH: "/refresh/rebuild",
  VIRTUAL_ITEMS: "/virtual-items/:refreshId"
};
