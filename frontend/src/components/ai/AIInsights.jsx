import React from "react";

import {
  Brain,
  Factory,
  PackageSearch,
  TrendingUp,
  AlertTriangle,
  Zap,
  BadgeCheck,
  Sparkles,
} from "lucide-react";

import "./AIInsights.css";

const insights = [
  {
    title: "Production Prediction",
    value: "18.5 Tons",
    description: "Expected production tomorrow",
    icon: <Factory size={28} />,
    gradient: ["#2563eb", "#3b82f6"],
  },

  {
    title: "Machine Failure Risk",
    value: "12%",
    description: "Rotogravure machine health",
    icon: <AlertTriangle size={28} />,
    gradient: ["#dc2626", "#f87171"],
  },

  {
    title: "Inventory Demand",
    value: "850 KG",
    description: "Expected BOPP requirement",
    icon: <PackageSearch size={28} />,
    gradient: ["#16a34a", "#22c55e"],
  },

  {
    title: "Sales Forecast",
    value: "₹25 L",
    description: "Next month prediction",
    icon: <TrendingUp size={28} />,
    gradient: ["#7c3aed", "#a855f7"],
  },

  {
    title: "Energy Efficiency",
    value: "91%",
    description: "Optimized machine power usage",
    icon: <Zap size={28} />,
    gradient: ["#0d9488", "#14b8a6"],
  },

  {
    title: "Quality Score",
    value: "98.2%",
    description: "Excellent product consistency",
    icon: <BadgeCheck size={28} />,
    gradient: ["#ea580c", "#f97316"],
  },
];

function AIInsights() {
  return (
    <div className="ai-section">
      <div className="ai-title">
        <span className="ai-title-icon">
          <Brain size={22} />
        </span>
        <h3>AI Business Insights</h3>
      </div>

      <div className="ai-grid">
        {insights.map((item, index) => (
          <div
            className="ai-card"
            key={index}
            style={{
              background: `linear-gradient(135deg, ${item.gradient[0]}, ${item.gradient[1]})`,
              boxShadow: `0 14px 28px -10px ${item.gradient[0]}88`,
            }}
          >
            <span className="ai-blob" />

            <div
              className="ai-icon"
              style={{ color: item.gradient[0] }}
            >
              {item.icon}
            </div>

            <p className="ai-card-title" style={{ color: "#ffffff" }}>
              {item.title}
            </p>
            <h2 style={{ color: "#ffffff" }}>{item.value}</h2>
            <p className="ai-card-desc" style={{ color: "rgba(255,255,255,0.9)" }}>
              {item.description}
            </p>
          </div>
        ))}
      </div>

      <div className="ai-recommendation">
        <span className="ai-rec-icon">
          <Sparkles size={22} />
        </span>
        <div>
          <h3>AI Recommendation</h3>
          <p>
            Based on current production trends, purchase additional BOPP film
            within 5 days to avoid production delay.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AIInsights;
