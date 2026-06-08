// gridColumns.js
// Exposes FLEX_MAP for designers to tune proportions without editing JSX.
// 90D (sales_90d) placed between STK and SUGG.
// STATUS shows empty when sentinel 'OrderNMC' is present.

export const FLEX_MAP = {
  sno: 0.35,
  product_name: 3.2,
  pack: 0.45,
  stock: 0.6,
  sales_90d: 0.7,       // 90D moved between STK and SUGG
  suggested_qty: 0.7,
  final_qty: 1.0,
  accepted_qty: 0.95,
  status: 0.85,
  hold_mode: 0.6,
  movement: 0.7,
  sub_location: 0.9,
  change_supplier: 0.35,
  remove_row: 0.35,
};

export const GRID_COLUMNS = [
  {
    headerName: "S",
    field: "sno",
    editable: false,
    suppressNavigable: true,
    cellClass: "px-cell px-cell-sno",
    headerClass: "px-header-right",
    flex: FLEX_MAP.sno,
    minWidth: 40,
  },

  {
    headerName: "PRODUCT",
    field: "product_name",
    editable: false,
    suppressNavigable: true,
    cellClass: "px-cell px-cell-product",
    headerClass: "px-header-left",
    flex: FLEX_MAP.product_name,
    minWidth: 160,
    tooltipField: "product_name",
    valueFormatter: ({ value }) => {
      if (!value) return "";
      if (value.length <= 40) return value;
      return `${value.slice(0, 38)}…`;
    },
  },

  {
    headerName: "PACK",
    field: "pack",
    editable: false,
    suppressNavigable: true,
    cellClass: "px-cell px-cell-pack px-cell-right",
    headerClass: "px-header-right",
    flex: FLEX_MAP.pack,
    minWidth: 48,
  },

  {
    headerName: "STK",
    field: "stock",
    editable: false,
    suppressNavigable: true,
    cellClass: "px-cell px-cell-stock px-cell-right",
    headerClass: "px-header-right",
    flex: FLEX_MAP.stock,
    minWidth: 56,
  },

  // 90D moved here (between STK and SUGG)
  {
    headerName: "90D",
    field: "sales_90d",
    editable: false,
    suppressNavigable: true,
    cellClass: "px-cell px-cell-sales px-cell-right px-cell-90d",
    headerClass: "px-header-right",
    flex: FLEX_MAP.sales_90d,
    minWidth: 64,
  },

  {
    headerName: "SUGG",
    field: "suggested_qty",
    editable: false,
    suppressNavigable: true,
    suppressKeyboardEvent: () => true,
    cellClass: "px-cell px-cell-sugg px-readonly px-cell-right",
    headerClass: "px-header-right",
    flex: FLEX_MAP.suggested_qty,
    minWidth: 64,
  },

  {
    headerName: "FINAL",
    field: "final_qty",
    editable: true,
    singleClickEdit: true,
    cellEditor: "numericEditor",
    cellClass: "px-cell px-cell-final px-editable-cell px-cell-right",
    headerClass: "px-header-right",
    flex: FLEX_MAP.final_qty,
    minWidth: 80,
  },

  {
    headerName: "ACC",
    field: "accepted_qty",
    editable: true,
    singleClickEdit: true,
    cellEditor: "numericEditor",
    // ACC: numeric alignment but no aggressive highlight
    cellClass: "px-cell px-cell-acc px-editable-cell px-cell-right",
    headerClass: "px-header-right",
    flex: FLEX_MAP.accepted_qty,
    minWidth: 80,
  },

  {
    headerName: "STATUS",
    field: "status",
    editable: false,
    suppressNavigable: true,
    cellClass: "px-cell px-cell-status",
    headerClass: "px-header-left",
    flex: FLEX_MAP.status,
    minWidth: 92,
    // show empty when sentinel 'OrderNMC' is present
    valueFormatter: (params) => {
      const status = params.data?.status;

      if (status === "OrderNMC") {
        return "";
      }

      return status || "";
    },
    cellClassRules: {
      "px-status-pending": (params) =>
        params.data?.status === "PENDING",

      "px-status-assigned": (params) =>
        params.data?.status === "ASSIGNED",

      "px-status-partial": (params) =>
        params.data?.status === "PARTIAL",

      "px-status-skipped": (params) =>
        params.data?.status === "SKIPPED",

      "px-status-failed": (params) =>
        params.data?.status === "FAILED",
    },
  },

  {
    headerName: "HOLD",
    field: "hold_mode",
    editable: (params) => params.data?.status === "SKIPPED",
    singleClickEdit: true,
    cellEditor: "agSelectCellEditor",
    cellEditorParams: { values: ["SALE", "DEMAND", "NOW"] },
    cellClass: "px-cell px-cell-hold",
    headerClass: "px-header-left",
    flex: FLEX_MAP.hold_mode,
    minWidth: 72,
  },

  {
    headerName: "MOV",
    field: "movement",
    editable: false,
    suppressNavigable: true,
    cellClass: "px-cell px-cell-movement",
    headerClass: "px-header-left",
    flex: FLEX_MAP.movement,
    minWidth: 68,
    cellClassRules: {
      "px-mov-fast": ({ value }) => value === "FAST",
      "px-mov-safe": ({ value }) => value === "SAFE",
      "px-mov-low": ({ value }) => value === "LOW",
      "px-mov-out": ({ value }) => value === "OUT",
    },
  },

  {
    headerName: "SUB",
    field: "sub_location",
    editable: false,
    suppressNavigable: true,
    cellClass: "px-cell px-cell-sub",
    headerClass: "px-header-left",
    flex: FLEX_MAP.sub_location,
    minWidth: 80,
  },

  {
    headerName: "⟳",
    field: "change_supplier",
    editable: false,
    suppressNavigable: true,
    cellClass: "px-cell px-cell-action",
    headerClass: "px-header-left",
    flex: FLEX_MAP.change_supplier,
    minWidth: 40,
  },

  {
    headerName: "✕",
    field: "remove_row",
    editable: false,
    suppressNavigable: true,
    cellClass: "px-cell px-cell-action px-cell-danger",
    headerClass: "px-header-left",
    flex: FLEX_MAP.remove_row,
    minWidth: 40,
  },
];
