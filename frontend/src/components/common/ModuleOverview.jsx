import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Users,
  Boxes,
  ShieldCheck,
  Truck,
  Wrench,
  BarChart3,
  ChevronRight,
} from "lucide-react";

import "./ModuleOverview.css";

// One tile per sidebar section not already covered by the top stat row.
const modules = [
  {
    title: "Sales",
    path: "/sales",
    icon: <ShoppingCart size={24} />,
    gradient: ["#16a34a", "#22c55e"],
    value: "38",
    label: "Open Quotations",
    sub: "12 enquiries awaiting response",
  },
  {
    title: "Masters",
    path: "/customers",
    icon: <Users size={24} />,
    gradient: ["#9333ea", "#a855f7"],
    value: "156",
    label: "Active Customers",
    sub: "42 suppliers · 320 products",
  },
  {
    title: "Purchase",
    path: "/purchase-orders",
    icon: <Boxes size={24} />,
    gradient: ["#d97706", "#f59e0b"],
    value: "6",
    label: "Open Purchase Orders",
    sub: "3 requests pending approval",
  },
  {
    title: "Quality Control",
    path: "/quality",
    icon: <ShieldCheck size={24} />,
    gradient: ["#db2777", "#ec4899"],
    value: "98.2%",
    label: "Batch Pass Rate",
    sub: "2 batches held for recheck",
  },
  {
    title: "Dispatch",
    path: "/dispatch",
    icon: <Truck size={24} />,
    gradient: ["#0d9488", "#14b8a6"],
    value: "9",
    label: "Shipments Today",
    sub: "45 tons scheduled",
  },
  {
    title: "Maintenance",
    path: "/maintenance",
    icon: <Wrench size={24} />,
    gradient: ["#65a30d", "#84cc16"],
    value: "1",
    label: "Under Maintenance",
    sub: "Next PM due in 5 days",
  },
  {
    title: "Reports",
    path: "/reports",
    icon: <BarChart3 size={24} />,
    gradient: ["#c026d3", "#d946ef"],
    value: "12",
    label: "Reports Generated",
    sub: "This month, all modules",
  },
];

function ModuleOverview() {
  const navigate = useNavigate();

  return (
    <div className="module-overview">
      <div className="module-overview-head">
        <h3>Modules at a Glance</h3>
        <p>Every workspace from the sidebar, summarized in one place</p>
      </div>

      <div className="module-grid">
        {modules.map((m, i) => (
          <button
            className="module-card"
            key={i}
            style={{
              background: `linear-gradient(135deg, ${m.gradient[0]}, ${m.gradient[1]})`,
              boxShadow: `0 12px 26px -8px ${m.gradient[0]}88`,
            }}
            onClick={() => navigate(m.path)}
          >
            <span className="module-blob" />

            <div className="module-card-top">
              <span className="module-icon" style={{ color: m.gradient[0] }}>
                {m.icon}
              </span>
              <ChevronRight size={16} className="module-arrow" />
            </div>

            <h2 style={{ color: "#ffffff" }}>{m.value}</h2>
            <p className="module-label" style={{ color: "#ffffff" }}>
              {m.label}
            </p>
            <p className="module-sub" style={{ color: "rgba(255,255,255,0.8)" }}>
              {m.sub}
            </p>
            <span className="module-title-tag">{m.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default ModuleOverview;
