import {
  IndianRupee,
  Gauge,
  ArrowDownToLine,
  ArrowUpFromLine,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import "./KpiCard.css";

const icons = {
  sales: IndianRupee,
  production: Gauge,
  receivables: ArrowDownToLine,
  payables: ArrowUpFromLine,
};

export default function KpiCard({ title, value, sub, trend, trendUp, icon, variant }) {
  const Icon = icons[icon] || IndianRupee;
  const TrendIcon = trendUp ? TrendingUp : TrendingDown;

  return (
    <div className={`kpi kpi-${variant}`}>
      <div className="kpi-top">
        <span className="kpi-title">{title}</span>
        <span className="kpi-icon">
          <Icon size={18} />
        </span>
      </div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-bottom">
        <span className="kpi-sub">{sub}</span>
        <span className={`kpi-trend ${trendUp ? "up" : "down"}`}>
          <TrendIcon size={13} />
          {trend}
        </span>
      </div>
    </div>
  );
}