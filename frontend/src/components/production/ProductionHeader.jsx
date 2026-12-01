import React from "react";

import { Factory, CalendarDays, Sun, Activity, Gauge } from "lucide-react";

import "./ProductionHeader.css";

function ProductionHeader() {
  return (
    <div className="ph-header">
      <div className="ph-glow" />

      <div className="ph-top">
        <div className="ph-left">
          <div className="ph-logo">
            <Factory size={30} />
          </div>

          <div>
            <span className="ph-eyebrow">Flexible Packaging &amp; Printing</span>
            <h1>Production Control Center</h1>
            <p>Monitor factory operations and machine performance, live</p>
          </div>
        </div>

        <div className="ph-right">
          <div className="ph-chip">
            <Sun size={16} />
            Morning Shift
          </div>

          <div className="ph-chip">
            <CalendarDays size={16} />
            14 Aug 2026
          </div>

          <div className="ph-chip live">
            <Activity size={16} />
            Factory Running
          </div>
        </div>
      </div>

      <div className="ph-strip">
        <div className="ph-strip-item">
          <Gauge size={16} />
          <div>
            <strong>92%</strong>
            <span>Overall Efficiency</span>
          </div>
        </div>

        <div className="ph-strip-item">
          <Factory size={16} />
          <div>
            <strong>10</strong>
            <span>Machines on Floor</span>
          </div>
        </div>

        <div className="ph-strip-item">
          <Activity size={16} />
          <div>
            <strong>45,200 pcs</strong>
            <span>Produced Today</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductionHeader;