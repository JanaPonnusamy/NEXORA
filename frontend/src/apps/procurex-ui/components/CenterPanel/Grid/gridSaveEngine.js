export function moveFocusToFinal(
  api,
  rowIndex
) {
  const nextRow = rowIndex + 1;

  api.ensureIndexVisible(
    nextRow,
    "middle"
  );

  api.setFocusedCell(
    nextRow,
    "final_qty"
  );

  setTimeout(() => {
    api.startEditingCell({
      rowIndex: nextRow,
      colKey: "final_qty"
    });
  }, 20);
}

export function updateRow(
  api,
  rowIndex,
  data
) {
  const node =
    api.getDisplayedRowAtIndex(
      rowIndex
    );

  if (!node) return;

  node.setData({
    ...data
  });

  api.refreshCells({
    force: true,
    rowNodes: [node]
  });
}

export async function saveRowToServer(
  row
) {
  return {
    success: true,
    data: row
  };
}