import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import InfoTip from "./InfoTip";
import "./StatCard.css";

export default function StatCard({ icon: Icon, tone = "purple", value, label, sub, chip, help, to }) {
  const body = (
    <>
      <div className="stat-top">
        <span className="stat-icon">
          <Icon size={22} />
        </span>
        <span className="stat-label">{label}</span>
      </div>

      <strong className="stat-value">{value}</strong>

      {sub && <p className="stat-sub">{sub}</p>}

      {chip && (
        <span className="stat-chip">
          {chip}
          <ChevronRight size={14} />
        </span>
      )}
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