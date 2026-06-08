export default function MetricsPanel({ summary }) {
  const safe = summary || {};

  return (
    <div>
      <div>Total: {safe.total || 0}</div>
      <div>Done: {safe.done || 0}</div>
      <div>Running: {safe.running || 0}</div>
      <div>Failed: {safe.failed || 0}</div>
      <div>Progress: {safe.progress || 0}%</div>
    </div>
  );
}