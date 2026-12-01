import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

import "./ColorfulStatCard.css";

// gradient: [fromColor, toColor] — background is set inline so it
// never depends on CSS custom property resolution succeeding.
function ColorfulStatCard({
  title,
  value,
  sub,
  icon,
  gradient = ["#2563eb", "#3b82f6"],
  trend,
  increase = true,
}) {
  return (
    <div
      className="cstat-card"
      style={{
        background: `linear-gradient(135deg, ${gradient[0]}, ${gradient[1]})`,
        boxShadow: `0 14px 30px -8px ${gradient[0]}88`,
      }}
    >
      <span className="cstat-blob cstat-blob-a" />
      <span className="cstat-blob cstat-blob-b" />

      <div className="cstat-top">
        <span className="cstat-icon" style={{ color: gradient[0] }}>
          {icon}
        </span>

        {trend && (
          <span className={`cstat-trend ${increase ? "up" : "down"}`}>
            {increase ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {trend}
          </span>
        )}
      </div>

      <h2 style={{ color: "#ffffff" }}>{value}</h2>
      <p className="cstat-title" style={{ color: "#ffffff" }}>
        {title}
      </p>
      {sub && (
        <p className="cstat-sub" style={{ color: "rgba(255,255,255,0.85)" }}>
          {sub}
        </p>
      )}
    </div>
  );
}

export default ColorfulStatCard;
