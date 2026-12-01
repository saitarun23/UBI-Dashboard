import React from "react";

import { CheckCircle, AlertTriangle, XCircle } from "lucide-react";

import "./StockHealth.css";

const materials = [
  {
    name: "BOPP Film 20 Micron",
    category: "Film · Printing base",
    stock: 82,
    status: "Healthy",
  },
  {
    name: "PET Film 12 Micron",
    category: "Film · Lamination",
    stock: 58,
    status: "Monitor",
  },
  {
    name: "Aluminium Foil 9 Micron",
    category: "Foil · Barrier layer",
    stock: 45,
    status: "Monitor",
  },
  {
    name: "Rotogravure Ink — Cyan",
    category: "Ink · Printing unit",
    stock: 22,
    status: "Critical",
  },
  {
    name: "Solventless Adhesive",
    category: "Adhesive · Lamination",
    stock: 74,
    status: "Healthy",
  },
  {
    name: "Zipper Tape (Resealable)",
    category: "Consumable · Pouching",
    stock: 15,
    status: "Critical",
  },
];

function StatusIcon({ status }) {
  if (status === "Healthy") return <CheckCircle size={19} />;
  if (status === "Monitor") return <AlertTriangle size={19} />;
  return <XCircle size={19} />;
}

function StockHealth() {
  return (
    <div className="sh-card">
      <div className="sh-header">
        <div>
          <h2>Stock Health Monitor</h2>
          <p>Real-time material availability across film, ink &amp; adhesive stores</p>
        </div>

        <div className="sh-legend">
          <div>
            <span className="dot green" />
            Healthy
          </div>
          <div>
            <span className="dot yellow" />
            Monitor
          </div>
          <div>
            <span className="dot red" />
            Reorder Now
          </div>
        </div>
      </div>

      <div className="sh-list">
        {materials.map((item, index) => (
          <div className="sh-row" key={index}>
            <div className="sh-info">
              <div className={`sh-status-icon ${item.status}`}>
                <StatusIcon status={item.status} />
              </div>

              <div>
                <h4>{item.name}</h4>
                <span>{item.category}</span>
              </div>
            </div>

            <div className="sh-progress-section">
              <div className="sh-progress-text">
                <strong className={item.status}>{item.status}</strong>
                <span>{item.stock}%</span>
              </div>

              <div className="sh-bar">
                <div
                  className={`sh-fill ${item.status}`}
                  style={{ width: `${item.stock}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default StockHealth;