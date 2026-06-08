import {
  moveFocusToFinal,
  updateRow,
  saveRowToServer
} from "./gridSaveEngine";

import {
  validateAcceptedQty
} from "./gridValidation";

export function setupGridKeyboard(api) {
  if (!api) return;

  const HOLD_VALUES = [
    "SALE",
    "DEMAND",
    "NOW"
  ];

  api.addEventListener(
    "cellFocused",
    (event) => {
      if (
        event.column?.getColId() !==
        "final_qty"
      ) {
        return;
      }

      setTimeout(() => {
        try {
          api.startEditingCell({
            rowIndex: event.rowIndex,
            colKey: "final_qty"
          });

          const input =
            document.querySelector(
              ".ag-cell-inline-editing input"
            );

          if (input) {
            input.focus();
            input.select();
          }
        } catch {}
      }, 10);
    }
  );

  api.addEventListener(
    "cellKeyDown",
    (event) => {
      const key =
        event.event.key;

      const rowIndex =
        event.rowIndex;

      const row =
        event.data;

      const col =
        event.column.getColId();

      // =====================
      // ENTER
      // =====================

      if (key === "Enter") {
        event.event.preventDefault();

        if (col === "hold_mode") {
          api.stopEditing();

          updateRow(
            api,
            rowIndex,
            row
          );

          saveRowToServer(row)
            .catch(() => {
              row.status =
                "FAILED";

              updateRow(
                api,
                rowIndex,
                row
              );
            });

          setTimeout(() => {
            moveFocusToFinal(
              api,
              rowIndex
            );
          }, 20);

          return;
        }

        if (col === "final_qty") {
          api.stopEditing();

          row.accepted_qty =
            row.final_qty;

          row.status =
            "ASSIGNED";

          updateRow(
            api,
            rowIndex,
            row
          );

          saveRowToServer(row)
            .catch(() => {
              row.status =
                "FAILED";

              updateRow(
                api,
                rowIndex,
                row
              );
            });

          setTimeout(() => {
            moveFocusToFinal(
              api,
              rowIndex
            );
          }, 20);

          return;
        }

        if (
          col ===
          "accepted_qty"
        ) {
          api.stopEditing();

          if (
            !validateAcceptedQty(
              row.final_qty,
              row.accepted_qty
            )
          ) {
            row.status =
              "FAILED";

            updateRow(
              api,
              rowIndex,
              row
            );

            return;
          }

          row.status =
            Number(
              row.accepted_qty
            ) <
            Number(
              row.final_qty
            )
              ? "PARTIAL"
              : "ASSIGNED";

          updateRow(
            api,
            rowIndex,
            row
          );

          saveRowToServer(row)
            .catch(() => {
              row.status =
                "FAILED";

              updateRow(
                api,
                rowIndex,
                row
              );
            });

          setTimeout(() => {
            moveFocusToFinal(
              api,
              rowIndex
            );
          }, 20);

          return;
        }
      }

      // =====================
      // ESC
      // =====================

      if (key === "Escape") {
        event.event.preventDefault();

        api.stopEditing();

        row.final_qty = 0;
        row.accepted_qty = 0;
        row.status = "SKIPPED";
        row.hold_mode = "SALE";

        updateRow(
          api,
          rowIndex,
          row
        );

        saveRowToServer(row)
          .catch(() => {
            row.status =
              "FAILED";

            updateRow(
              api,
              rowIndex,
              row
            );
          });

        api.setFocusedCell(
          rowIndex,
          "hold_mode"
        );

        setTimeout(() => {
          try {
            api.startEditingCell({
              rowIndex,
              colKey:
                "hold_mode"
            });
          } catch {}
        }, 20);

        return;
      }

      // =====================
      // RIGHT
      // =====================

      if (key === "ArrowRight") {
        event.event.preventDefault();

        if (
          col === "final_qty"
        ) {
          api.stopEditing();

          row.status =
            "PARTIAL";

          updateRow(
            api,
            rowIndex,
            row
          );

          api.setFocusedCell(
            rowIndex,
            "accepted_qty"
          );

          setTimeout(() => {
            try {
              api.startEditingCell({
                rowIndex,
                colKey:
                  "accepted_qty"
              });

              const input =
                document.querySelector(
                  ".ag-cell-inline-editing input"
                );

              if (input) {
                input.focus();
                input.select();
              }
            } catch {}
          }, 20);

          return;
        }

        if (
          col ===
          "accepted_qty"
        ) {
          api.setFocusedCell(
            rowIndex,
            "hold_mode"
          );

          return;
        }
      }

      // =====================
      // LEFT
      // =====================

      if (key === "ArrowLeft") {
        event.event.preventDefault();

        if (
          col ===
          "accepted_qty"
        ) {
          api.setFocusedCell(
            rowIndex,
            "final_qty"
          );

          setTimeout(() => {
            try {
              api.startEditingCell({
                rowIndex,
                colKey:
                  "final_qty"
              });

              const input =
                document.querySelector(
                  ".ag-cell-inline-editing input"
                );

              if (input) {
                input.focus();
                input.select();
              }
            } catch {}
          }, 10);

          return;
        }
      }

      // =====================
      // UP
      // =====================

      if (key === "ArrowUp") {
        event.event.preventDefault();

        const prevIndex =
          Math.max(
            0,
            rowIndex - 1
          );

        api.setFocusedCell(
          prevIndex,
          "final_qty"
        );

        return;
      }

      // =====================
      // DOWN
      // =====================

      if (key === "ArrowDown") {
        event.event.preventDefault();

        moveFocusToFinal(
          api,
          rowIndex
        );

        return;
      }

      // =====================
      // BACKTICK
      // =====================

      if (key === "`") {
        event.event.preventDefault();

        api.stopEditing();

        row.final_qty =
          row.suggested_qty;

        row.accepted_qty = 0;

        row.status =
          "PENDING";

        row.hold_mode = "";

        updateRow(
          api,
          rowIndex,
          row
        );

        saveRowToServer(row)
          .catch(() => {
            row.status =
              "FAILED";

            updateRow(
              api,
              rowIndex,
              row
            );
          });

        api.setFocusedCell(
          rowIndex,
          "final_qty"
        );

        setTimeout(() => {
          try {
            api.startEditingCell({
              rowIndex,
              colKey:
                "final_qty"
            });
          } catch {}
        }, 20);

        return;
      }

      // =====================
      // HOLD UP / DOWN
      // =====================

      if (
        col === "hold_mode" &&
        (
          key === "ArrowUp" ||
          key === "ArrowDown"
        )
      ) {
        event.event.preventDefault();

        const current =
          (
            row.hold_mode || ""
          ).toUpperCase();

        const idx =
          HOLD_VALUES.indexOf(
            current
          );

        let nextIdx = 0;

        if (
          key === "ArrowUp"
        ) {
          nextIdx =
            idx <= 0
              ? HOLD_VALUES.length - 1
              : idx - 1;
        } else {
          nextIdx =
            idx === -1
              ? 0
              : (
                  idx + 1
                ) %
                HOLD_VALUES.length;
        }

        row.hold_mode =
          HOLD_VALUES[nextIdx];

        api.stopEditing();

        updateRow(
          api,
          rowIndex,
          row
        );

        api.setFocusedCell(
          rowIndex,
          "hold_mode"
        );

        setTimeout(() => {
          try {
            api.startEditingCell({
              rowIndex,
              colKey:
                "hold_mode"
            });
          } catch {}
        }, 10);

        return;
      }
    }
  );
}