import React from "react";

import {
  BrainCircuit,
  AlertTriangle,
  TrendingUp,
  CheckCircle,
  Sparkles,
} from "lucide-react";

import "./InventoryAIInsights.css";

const insights = [
  {
    title: "Cyan Ink Stock Risk",
    description:
      "Current stock covers only 4 print jobs — reorder before Fri to avoid a line stoppage.",
    type: "danger",
    icon: <AlertTriangle size={20} />,
  },
  {
    title: "Reorder Recommendation",
    description: "Purchase 15 Tons of BOPP Film before 18 Aug for the upcoming pouch run.",
    type: "warning",
    icon: <TrendingUp size={20} />,
  },
  {
    title: "Lamination Adhesive Usage",
    description: "Consumption is up 22% this month due to higher retort pouch orders.",
    type: "info",
    icon: <Sparkles size={20} />,
  },
  {
    title: "PET Film Stock",
    description: "Sufficient stock available to run production for the next 38 days.",
    type: "success",
    icon: <CheckCircle size={20} />,
  },
];

function InventoryAIInsights() {
  return (
    <div className="ai-card-wrapper">
      <div className="ai-title">
        <div className="ai-brain">
          <BrainCircuit size={22} />
        </div>

        <div>
          <h2>AI Inventory Insights</h2>
          <p>Smart stock prediction for films, inks &amp; adhesives</p>
        </div>
      </div>

      <div className="ai-cards">
        {insights.map((item, index) => (
          <div className={`ai-card ${item.type}`} key={index}>
            <div className="ai-icon">{item.icon}</div>

            <div className="ai-content">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default InventoryAIInsights;