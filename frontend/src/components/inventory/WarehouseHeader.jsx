import React from "react";

import {
  Warehouse,
  MapPin,
  Clock,
  Thermometer,
  Layers,
  ShieldCheck,
} from "lucide-react";

import "./WarehouseHeader.css";

function WarehouseHeader() {
  return (
    <div className="wh-header">
      <div className="wh-header-glow" />

      <div className="wh-top">
        <div className="wh-title">
          <div className="wh-icon">
            <Warehouse size={30} />
          </div>

          <div>
            <span className="wh-eyebrow">Flexible Packaging &amp; Printing</span>
            <h2>UB Industries — Warehouse</h2>
            <p>Raw material &amp; finished goods storage, live tracking</p>
          </div>
        </div>

        <div className="wh-info">
          <div className="wh-info-item">
            <MapPin size={17} />

            <div>
              <span>Location</span>
              <strong>Visakhapatnam Plant</strong>
            </div>
          </div>

          <div className="wh-info-item">
            <Clock size={17} />

            <div>
              <span>Last Updated</span>
              <strong>14 Aug 2026 | 09:40 AM</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="wh-strip">
        <div className="wh-strip-item">
          <div className="wh-strip-icon teal">
            <Layers size={16} />
          </div>
          <div>
            <strong>6</strong>
            <span>Storage Zones</span>
          </div>
        </div>

        <div className="wh-strip-item">
          <div className="wh-strip-icon blue">
            <ShieldCheck size={16} />
          </div>
          <div>
            <strong>142</strong>
            <span>Active Batches</span>
          </div>
        </div>

        <div className="wh-strip-item">
          <div className="wh-strip-icon amber">
            <Thermometer size={16} />
          </div>
          <div>
            <strong>22°C · 45% RH</strong>
            <span>Film &amp; Ink Store</span>
          </div>
        </div>
      </div>

      <div className="wh-capacity">
        <div className="wh-capacity-header">
          <h3>Storage Capacity</h3>
          <strong>78%</strong>
        </div>

        <div className="wh-capacity-bar">
          <div className="wh-capacity-fill" style={{ width: "78%" }} />
        </div>

        <p>7,800 Sq.ft used of 10,000 Sq.ft across raw material and FG zones</p>
      </div>
    </div>
  );
}

export default WarehouseHeader;