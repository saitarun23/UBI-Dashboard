const toneMap = {
  Running: "green",
  Active: "green",
  Won: "green",
  Approved: "green",
  Dispatched: "green",
  Confirmed: "green",
  "Ready to Dispatch": "green",
  Delayed: "red",
  Breakdown: "red",
  Lost: "red",
  Rejected: "red",
  Inactive: "red",
  "On Hold": "amber",
  Idle: "amber",
  Negotiation: "amber",
  Draft: "amber",
  Revised: "amber",
  "Under Estimation": "amber",
  New: "blue",
  Assigned: "blue",
  "In Production": "blue",
  Quoted: "purple",
  Sent: "purple",
};

export default function StatusBadge({ status, label }) {
  const tone = toneMap[status] || "blue";
  return <span className={`badge badge-${tone}`}>{label || status}</span>;
}