export const trace = (label, data = null) => {
  const time = new Date().toISOString();
  console.log(`[TRACE UI] ${time} → ${label}`, data || "");
};