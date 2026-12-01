import React from "react";

import {
  Boxes,
  IndianRupee,
  AlertTriangle,
  Truck,
  Warehouse,
} from "lucide-react";

import "./InventoryOverview.css";

const data = [
  {
    title: "Total SKUs",
    value: "320",
    desc: "Films, inks, adhesives & FG",
    icon: <Boxes size={21} />,
    tone: "teal",
  },

  {
    title: "Stock Value",
    value: "₹1.84 Cr",
    desc: "Raw material + finished goods",
    icon: <IndianRupee size={21} />,
    tone: "blue",
  },

  {
    title: "Low Stock Alerts",
    value: "18",
    desc: "Below minimum stock level",
    icon: <AlertTriangle size={21} />,
    tone: "rose",
  },

  {
    title: "Incoming Stock",
    value: "45 Tons",
    desc: "Across 6 open purchase orders",
    icon: <Truck size={21} />,
    tone: "violet",
  },

  {
    title: "Warehouse Utilization",
    value: "78%",
    desc: "7,800 of 10,000 Sq.ft used",
    icon: <Warehouse size={21} />,
    tone: "amber",
  },
];

function InventoryOverview() {
  return (
    <div className="inv-overview">
      {data.map((item, index) => (
        <div className={`inv-overview-card ${item.tone}`} key={index}>
          <div className="inv-overview-glow" />

          <div className="inv-overview-icon">{item.icon}</div>

          <div className="inv-overview-body">
            <strong>{item.value}</strong>
            <span>{item.title}</span>
            <small>{item.desc}</small>
          </div>
        </div>
      ))}
    </div>
  );
}

export default InventoryOverview;