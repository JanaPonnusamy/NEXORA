const STORAGE_KEY = "PX_GRID_STATE_V3_4A";

export function loadGridState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

export function saveGridState(state) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(state)
  );
}

export function saveColumnVisibility(columnApi) {
  const state = {};

  columnApi.getColumns().forEach((col) => {
    state[col.getColId()] = col.isVisible();
  });

  saveGridState({
    visibility: state,
  });
}

export function restoreColumnVisibility(columnApi) {
  const state = loadGridState();

  if (!state.visibility) return;

  Object.entries(state.visibility).forEach(
    ([key, visible]) => {
      columnApi.setColumnVisible(key, visible);
    }
  );
}