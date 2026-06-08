import React, { useRef, useMemo, useCallback, useEffect } from "react";
import { AgGridReact } from "ag-grid-react";

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

import { GRID_COLUMNS as ORIGINAL_GRID_COLUMNS } from "./gridColumns";
import { rowClassRules as ORIGINAL_ROW_CLASS_RULES } from "./rowStyles";
import { setupGridKeyboard } from "./gridKeyboard";

import NumericEditor from "./NumericEditor";
import StatusChip from "./StatusChip";

import "./ProcureGrid.css";

/* small debounce */
function debounce(fn, wait = 120) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

/**
 * Props:
 * - rowData
 * - supplierKey (value that changes when supplier changes)
 */
export default function ProcureGrid({ rowData = [], supplierKey = null }) {
  const gridRef = useRef(null);
  const lastSupplierRef = useRef(supplierKey);

  const defaultColDef = useMemo(
    () => ({
      sortable: false,
      filter: false,
      resizable: true,
      editable: false,
      suppressKeyboardEvent: null,
      cellClass: "px-cell",
      headerClass: "px-header-cell",
      tooltipComponentParams: { color: "#fff" },
    }),
    []
  );

  const frameworkComponents = useMemo(
    () => ({
      numericEditor: NumericEditor,
      statusChip: StatusChip,
    }),
    []
  );

  // Build columnDefs from original GRID_COLUMNS but convert widths to flex/minWidth,
  // wire editors/renderers and cellClassRules for color-only movement and edited highlights.
  const columnDefs = useMemo(() => {
    const flexMap = {
      sno: 0.4,
      product_name: 3.0,
      pack: 0.45,
      stock: 0.6,
      suggested_qty: 0.6,
      final_qty: 1.0,
      accepted_qty: 0.9,
      status: 0.8,
      hold_mode: 0.6,
      sales_90d: 0.8,
      movement: 0.7,
      sub_location: 0.8,
      change_supplier: 0.35,
      remove_row: 0.35,
    };

    return ORIGINAL_GRID_COLUMNS.map((c) => {
      const copy = { ...c };

      // use flex/minWidth instead of fixed width
      copy.flex = flexMap[copy.field] ?? 0.9;
      copy.minWidth = copy.minWidth || Math.max(48, copy.width || 56);
      delete copy.width;

      // header alignment classes
      if (["sno", "pack", "stock", "suggested_qty", "final_qty", "accepted_qty", "sales_90d"].includes(copy.field)) {
        copy.headerClass = `${copy.headerClass ?? ""} px-header-right`.trim();
      } else {
        copy.headerClass = `${copy.headerClass ?? ""} px-header-left`.trim();
      }

      // product column tweaks
      if (copy.field === "product_name") {
        copy.tooltipField = "product_name";
        copy.cellClass = `${copy.cellClass ?? ""} px-cell-product`.trim();
      }

      // right align numeric columns
      const rightAlign = ["stock", "suggested_qty", "final_qty", "accepted_qty", "sales_90d"];
      if (rightAlign.includes(copy.field)) {
        copy.cellClass = `${copy.cellClass ?? ""} px-cell-right`.trim();
      }

      // FINAL editor: numeric editor, highlight only final column when edited
      if (copy.field === "final_qty") {
        copy.cellEditor = "numericEditor";
        copy.editable = true;
        copy.singleClickEdit = true;
        copy.valueParser = (params) => {
          const v = params.newValue;
          const n = parseInt(String(v).replace(/\D/g, "") || "0", 10);
          return Number.isNaN(n) ? 0 : Math.max(0, n);
        };
        copy.valueFormatter = (params) => {
          const v = params.value ?? "";
          return v === "" ? "" : Number(v).toLocaleString();
        };

        copy.cellClassRules = {
          "px-cell-final-edited": (params) => {
            if (!params || !params.data) return false;
            return Number(params.value) !== Number(params.data?.suggested_qty);
          },
          "px-final-assigned": (params) => params.data?.status === "ASSIGNED",
          "px-final-partial": (params) => params.data?.status === "PARTIAL",
          "px-final-skipped": (params) => params.data?.status === "SKIPPED",
        };
      }

      // ACCEPT column: editable but no aggressive highlight
      if (copy.field === "accepted_qty") {
        copy.cellEditor = "numericEditor";
        copy.editable = true;
        copy.singleClickEdit = true;
        copy.valueParser = (params) => {
          const v = params.newValue;
          const n = parseInt(String(v).replace(/\D/g, "") || "0", 10);
          return Number.isNaN(n) ? 0 : Math.max(0, n);
        };
        copy.valueFormatter = (params) => {
          const v = params.value ?? "";
          return v === "" ? "" : Number(v).toLocaleString();
        };

        copy.cellClassRules = {
          "px-acc-diff": (params) =>
            params.data && params.value !== "" && Number(params.value) !== Number(params.data?.final_qty),
        };
      }

      // status column uses renderer
      if (copy.field === "status") {
        copy.cellRenderer = "statusChip";
        copy.editable = false;
        copy.suppressNavigable = true;
      }

      // hold column: editable only when SKIPPED; Up/Down will be handled in keyboard file
      if (copy.field === "hold_mode") {
        copy.editable = (params) => params.data?.status === "SKIPPED";
        copy.singleClickEdit = true;
        copy.cellEditor = "agSelectCellEditor";
        copy.cellEditorParams = { values: ["SALE", "DEMAND", "NOW"] };
        copy.cellClassRules = {
          "px-hold-now": (params) => params.value === "NOW",
          "px-hold-demand": (params) => params.value === "DEMAND",
          "px-hold-sale": (params) => params.value === "SALE",
        };
      }

      // movement column: font color only
      if (copy.field === "movement") {
        copy.cellClassRules = {
          "px-mov-fast": ({ value }) => value === "FAST",
          "px-mov-safe": ({ value }) => value === "SAFE",
          "px-mov-low": ({ value }) => value === "LOW",
          "px-mov-out": ({ value }) => value === "OUT",
        };
      }

      // pack/stock/sugg color classes
      if (copy.field === "pack") copy.cellClass = `${copy.cellClass ?? ""} px-cell-pack`.trim();
      if (copy.field === "stock") copy.cellClass = `${copy.cellClass ?? ""} px-cell-stock`.trim();
      if (copy.field === "suggested_qty") copy.cellClass = `${copy.cellClass ?? ""} px-cell-sugg`.trim();

      // center action icons
      if (["change_supplier", "remove_row"].includes(copy.field)) {
        copy.cellClass = `${copy.cellClass ?? ""} px-cell-action`.trim();
      }

      return copy;
    });
  }, []);

  // onGridReady: setup keyboard and size columns to fit viewport
  const onGridReady = useCallback((params) => {
    gridRef.current = params.api;
    try {
      setupGridKeyboard(params.api);
    } catch (e) {
      // non-fatal
    }

    // initial sizing (deferred to allow layout)
    setTimeout(() => {
      try {
        params.api.sizeColumnsToFit();
      } catch (e) {}
    }, 80);
  }, []);

  // debounce sizing on container resize
  const onGridSizeChanged = useCallback(
    debounce((params) => {
      try {
        params.api.sizeColumnsToFit();
      } catch (e) {}
    }, 120),
    []
  );

  // When supplierKey changes, focus first row final_qty and start editing
  useEffect(() => {
    if (supplierKey === lastSupplierRef.current) return;
    lastSupplierRef.current = supplierKey;

    const api = gridRef.current;
    if (!api) return;

    const rowCount = api.getDisplayedRowCount();
    if (rowCount === 0) return;

    setTimeout(() => {
      try {
        api.ensureIndexVisible(0, "top");
        api.setFocusedCell(0, "final_qty");
        api.startEditingCell({ rowIndex: 0, colKey: "final_qty" });
      } catch (e) {}
    }, 60);
  }, [supplierKey]);

  return (
    <div className="procure-grid-wrapper" role="region" aria-label="Procurement grid">
      <div className="ag-theme-alpine procure-grid-theme">
        <AgGridReact
          ref={gridRef}
          rowData={rowData}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          frameworkComponents={frameworkComponents}
          rowClassRules={ORIGINAL_ROW_CLASS_RULES}
          rowHeight={36}
          headerHeight={34}
          singleClickEdit={true}
          stopEditingWhenCellsLoseFocus={false}
          suppressRowClickSelection={true}
          suppressMovableColumns={true}
          suppressMenuHide={true}
          suppressHorizontalScroll={true}
          onGridReady={onGridReady}
          onGridSizeChanged={onGridSizeChanged}
          tooltipShowDelay={500}
          domLayout="normal"
        />
      </div>
    </div>
  );
}
