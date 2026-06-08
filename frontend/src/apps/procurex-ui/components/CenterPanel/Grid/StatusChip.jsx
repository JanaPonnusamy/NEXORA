import React from "react";

/**
 * StatusChip - small pill renderer for status column
 * - uses color + icon
 * - accessible aria-label
 */
export default function StatusChip({ value }) {
  const map = {
    PENDING: { label: "PENDING", color: "#ffc15a", bg: "rgba(255,184,77,0.04)", icon: "⏳" },
    ASSIGNED: { label: "ASSIGNED", color: "#58ffaf", bg: "rgba(0,255,145,0.04)", icon: "✅" },
    PARTIAL: { label: "PARTIAL", color: "#ffd86b", bg: "rgba(255,214,92,0.04)", icon: "🟡" },
    SKIPPED: { label: "SKIPPED", color: "#ff8787", bg: "rgba(255,84,84,0.04)", icon: "⛔" },
    FAILED: { label: "FAILED", color: "#ff5c5c", bg: "rgba(255,0,0,0.06)", icon: "❌" },
  };

  const s = map[value] || { label: value || "UNKNOWN", color: "#d9e5ef", bg: "transparent", icon: "" };

  return (
    <div
      className="px-status-chip"
      role="status"
      aria-label={`Status ${s.label}`}
      style={{ background: s.bg, color: s.color }}
    >
      <span className="px-status-icon" aria-hidden style={{ color: s.color }}>
        {s.icon}
      </span>
      <span className="px-status-text" style={{ color: s.color }}>
        {s.label}
      </span>
    </div>
  );
}
