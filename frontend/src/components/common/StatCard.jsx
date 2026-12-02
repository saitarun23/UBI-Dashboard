import { Link } from "react-router-dom";
import InfoTip from "./InfoTip";
import "./StatCard.css";

export default function StatCard({ icon: Icon, tone = "purple", value, label, help, to }) {
  const body = (
    <>
      <span className="stat-icon">
        <Icon size={20} />
      </span>
      <div className="stat-text">
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </>
  );

  return (
    <div className={`stat stat-bg-${tone}`}>
      {to ? (
        <Link to={to} className="stat-link">
          {body}
        </Link>
      ) : (
        <div className="stat-link">{body}</div>
      )}
      {help && <InfoTip text={help} title={label} align="end" />}
    </div>
  );
}