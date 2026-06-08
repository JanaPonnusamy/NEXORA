import { useEffect } from "react";

import { useKeyboardStore } from "../state/keyboardStore";

export default function useKeyboardFlow() {

  const setLastAction =
    useKeyboardStore(
      state => state.setLastAction
    );

  const setFocusZone =
    useKeyboardStore(
      state => state.setFocusZone
    );

  useEffect(() => {

    const handleKeyDown = (event) => {

      const key = event.key;

      /* =====================================
         ENTER
      ===================================== */

      if(key === "Enter"){

        event.preventDefault();

        setLastAction("ASSIGN_NEXT");

        console.log(
          "[PROCUREX] ENTER → ASSIGN + NEXT"
        );

        return;
      }

      /* =====================================
         ESC
      ===================================== */

      if(key === "Escape"){

        event.preventDefault();

        setLastAction("SKIP_ROW");

        console.log(
          "[PROCUREX] ESC → SKIP"
        );

        return;
      }

      /* =====================================
         RIGHT
      ===================================== */

      if(key === "ArrowRight"){

        setLastAction("PARTIAL_ASSIGN");

        console.log(
          "[PROCUREX] → PARTIAL"
        );

        return;
      }

      /* =====================================
         UP
      ===================================== */

      if(key === "ArrowUp"){

        setLastAction("ROW_UP");

        console.log(
          "[PROCUREX] ↑ ROW UP"
        );

        return;
      }

      /* =====================================
         DOWN
      ===================================== */

      if(key === "ArrowDown"){

        setLastAction("ROW_DOWN");

        console.log(
          "[PROCUREX] ↓ ROW DOWN"
        );

        return;
      }

      /* =====================================
         BACKTICK
      ===================================== */

      if(key === "`"){

        setLastAction("RESET_ROW");

        console.log(
          "[PROCUREX] RESET ROW"
        );

        return;
      }

      /* =====================================
         CTRL + B
      ===================================== */

      if(
        event.ctrlKey &&
        key.toLowerCase() === "b"
      ){

        event.preventDefault();

        setFocusZone("bill-panel");

        setLastAction("FOCUS_BILL_PANEL");

        console.log(
          "[PROCUREX] CTRL+B → BILL PANEL"
        );

        return;
      }

      /* =====================================
         CTRL + F
      ===================================== */

      if(
        event.ctrlKey &&
        key.toLowerCase() === "f"
      ){

        event.preventDefault();

        setFocusZone("product-search");

        setLastAction("FOCUS_PRODUCT_SEARCH");

        console.log(
          "[PROCUREX] CTRL+F → PRODUCT SEARCH"
        );

        return;
      }

      /* =====================================
         CTRL + S
      ===================================== */

      if(
        event.ctrlKey &&
        key.toLowerCase() === "s"
      ){

        event.preventDefault();

        setFocusZone("supplier-search");

        setLastAction("FOCUS_SUPPLIER_SEARCH");

        console.log(
          "[PROCUREX] CTRL+S → SUPPLIER SEARCH"
        );

        return;
      }

      /* =====================================
         CTRL + E
      ===================================== */

      if(
        event.ctrlKey &&
        key.toLowerCase() === "e"
      ){

        event.preventDefault();

        setFocusZone("export-panel");

        setLastAction("FOCUS_EXPORT");

        console.log(
          "[PROCUREX] CTRL+E → EXPORT"
        );

        return;
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };

  },[
    setLastAction,
    setFocusZone
  ]);
}
