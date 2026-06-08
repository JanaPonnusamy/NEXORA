import React from "react";

/**
 * NumericEditor - AG Grid React editor
 * - selects all on focus (overwrite mode)
 * - arrow up/down step
 * - Enter/Escape handled by grid keyboard handlers
 */
export default function NumericEditor(props) {
  const ref = React.useRef(null);
  const [value, setValue] = React.useState(
    props.value === undefined || props.value === null ? "" : String(props.value)
  );

  React.useEffect(() => {
    if (ref.current) {
      ref.current.focus();
      ref.current.select(); // overwrite mode
    }
  }, []);

  // expose getValue for AG Grid
  React.useImperativeHandle(props.ref, () => ({
    getValue: () => {
      const n = parseInt(String(value).replace(/\D/g, "") || "0", 10);
      return Number.isNaN(n) ? 0 : Math.max(0, n);
    },
  }));

  const onKeyDown = (e) => {
    if (e.key === "ArrowUp") {
      e.stopPropagation();
      setValue(String((parseInt(value || "0", 10) || 0) + 1));
    } else if (e.key === "ArrowDown") {
      e.stopPropagation();
      setValue(String(Math.max(0, (parseInt(value || "0", 10) || 0) - 1)));
    } else if (e.key === "Escape") {
      props.stopEditing(true);
    } else if (e.key === "Enter") {
      props.stopEditing();
    } else {
      // allow only digits
      // do not prevent navigation keys
    }
  };

  return (
    <input
      ref={ref}
      className="px-numeric-editor"
      inputMode="numeric"
      value={value}
      onChange={(e) => setValue(e.target.value.replace(/[^\d]/g, ""))}
      onKeyDown={onKeyDown}
      onBlur={() => props.stopEditing()}
      aria-label={`Edit ${props.colDef?.headerName ?? "value"}`}
    />
  );
}
