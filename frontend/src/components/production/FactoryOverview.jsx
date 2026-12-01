import React from "react";

import {
  Activity,
  PackageCheck,
  Target,
  XCircle,
  Wrench,
  Power,
} from "lucide-react";

import "./FactoryOverview.css";

function FactoryOverview() {
  return (
    <section className="factory-overview">
      <div className="overview-panel status-panel">
        <div className="overview-glow" />

        <div className="overview-title">
          <div className="overview-icon">
            <Activity size={22} />
          </div>

          <div>
            <h2>Factory Status</h2>
            <p>Current machine condition</p>
          </div>
        </div>

        <div className="status-grid">
          <div className="status-chip running">
            <Power size={16} />
            <span>Running</span>
            <strong>8</strong>
          </div>

          <div className="status-chip maintenance">
            <Wrench size={16} />
            <span>Maintenance</span>
            <strong>1</strong>
          </div>

          <div className="status-chip stopped">
            <XCircle size={16} />
            <span>Stopped</span>
            <strong>1</strong>
          </div>
        </div>

        <div className="efficiency-box">
          <div className="efficiency-top">
            <p>Overall Efficiency</p>
            <h3>92%</h3>
          </div>

          <div className="efficiency-bar">
            <div style={{ width: "92%" }}></div>
          </div>
        </div>
      </div>

      <div className="overview-panel production-panel">
        <div className="overview-glow" />

        <div className="overview-title">
          <div className="overview-icon blue">
            <PackageCheck size={22} />
          </div>

          <div>
            <h2>Today's Production</h2>
            <p>Factory output summary</p>
          </div>
        </div>

        <div className="production-values">
          <div>
            <Target size={18} />
            <span>Target</span>
            <strong>50,000 pcs</strong>
          </div>

          <div>
            <Activity size={18} />
            <span>Produced</span>
            <strong>45,200 pcs</strong>
          </div>

          <div>
            <XCircle size={18} />
            <span>Rejected</span>
            <strong>420 pcs</strong>
          </div>
        </div>

        <div className="completion">
          <div className="completion-top">
            <span>Completion</span>
            <strong>90%</strong>
          </div>

          <div className="completion-bar">
            <div style={{ width: "90%" }}></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FactoryOverview;