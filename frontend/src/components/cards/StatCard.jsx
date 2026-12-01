import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

import "./StatCard.css";

function StatCard({ title, value, icon, color, percentage, increase = true }) {
  return (
    <div
      className="stat-card"
      style={{
        "--card-color": color,
      }}
    >
      <div className="stat-header">
        <div className="stat-icon">{icon}</div>

        <div className={increase ? "trend positive" : "trend negative"}>
          {increase ? <TrendingUp size={16} /> : <TrendingDown size={16} />}

          {percentage}
        </div>
      </div>

      <div className="stat-content">
        <p>{title}</p>

        <h2>{value}</h2>

        <span>Compared to last month</span>
      </div>
    </div>
  );
}

export default StatCard;
