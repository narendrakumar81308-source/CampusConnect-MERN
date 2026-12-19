export default function StatusBadge({ status }) {
  const cls = status === "Resolved" ? "resolved" : status === "In Progress" ? "progress" : "pending";
  return <span className={`status-badge ${cls}`}><span />{status}</span>;
}
