import React from "react";
import { LayoutDashboard, MapPin, Clock } from "lucide-react";

import "./DashboardHero.css";

function DashboardHero({
  plantName = "Urmila Bhupathiraju Industries",
  location = "Visakhapatnam Plant",
  metrics = [
    { label: "Open Orders", value: "245" },
    { label: "Active Machines", value: "4 / 5" },
    { label: "Today's Revenue", value: "₹1.8 L" },
  ],
  progressLabel = "Monthly Order Fulfillment",
  progressValue = 82,
}) {
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timeStr = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="dash-hero">
      <div className="dash-hero-top">
        <div className="dash-hero-title">
          <span className="dash-hero-icon">
            <LayoutDashboard size={26} />
          </span>
          <div>
            <h1>{plantName}</h1>
            <p>Live overview across sales, production &amp; inventory</p>
          </div>
        </div>

        <div className="dash-hero-meta">
          <div>
            <span className="meta-label">
              <MapPin size={13} /> Location
            </span>
            <strong>{location}</strong>
          </div>
          <div>
            <span className="meta-label">
              <Clock size={13} /> Last Updated
            </span>
            <strong>
              {dateStr} | {timeStr}
            </strong>
          </div>
        </div>
      </div>

      <div className="dash-hero-chips">
        {metrics.map((m, i) => (
          <div className="dash-hero-chip" key={i}>
            <strong>{m.value}</strong>
            <span>{m.label}</span>
          </div>
        ))}
      </div>

      <div className="dash-hero-progress">
        <div className="progress-header">
          <span>{progressLabel}</span>
          <strong>{progressValue}%</strong>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progressValue}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default DashboardHero;
