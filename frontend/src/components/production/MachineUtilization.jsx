import React from "react";

import { BarChart3, Clock, AlertTriangle, Gauge } from "lucide-react";

import "./MachineUtilization.css";

const machines = [
  {
    name: "Rotogravure Machine 01",
    running: "18 hrs",
    downtime: "2 hrs",
    efficiency: 90,
  },
  {
    name: "Lamination Machine 02",
    running: "15 hrs",
    downtime: "4 hrs",
    efficiency: 78,
  },
  {
    name: "Slitting Machine 03",
    running: "20 hrs",
    downtime: "1 hr",
    efficiency: 95,
  },
  {
    name: "Pouch Making Machine",
    running: "17 hrs",
    downtime: "3 hrs",
    efficiency: 85,
  },
];

const effClass = (value) => {
  if (value >= 90) return "high";
  if (value >= 80) return "mid";
  return "low";
};

function MachineUtilization() {
  return (
    <section className="mu-card">
      <div className="mu-header">
        <div>
          <h2>Machine Utilization Analytics</h2>
          <p>Machine performance and efficiency tracking</p>
        </div>

        <div className="mu-icon">
          <BarChart3 size={22} />
        </div>
      </div>

      <div className="mu-list">
        {machines.map((machine, index) => (
          <div className="mu-row" key={index}>
            <div className="mu-name">
              <h3>{machine.name}</h3>
            </div>

            <div className="mu-metric">
              <Clock size={16} />
              <span>Running</span>
              <strong>{machine.running}</strong>
            </div>

            <div className="mu-metric">
              <AlertTriangle size={16} />
              <span>Downtime</span>
              <strong>{machine.downtime}</strong>
            </div>

            <div className="mu-efficiency">
              <div className="mu-efficiency-top">
                <Gauge size={15} />
                <strong className={effClass(machine.efficiency)}>
                  {machine.efficiency}%
                </strong>
              </div>

              <div className="mu-bar">
                <div
                  className={effClass(machine.efficiency)}
                  style={{ width: `${machine.efficiency}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default MachineUtilization;