import React from "react";
import { ClipboardList, FileText, ShoppingCart, Truck, Check } from "lucide-react";

import "./SalesJourney.css";

// The four stages every customer order moves through, in order.
// Keep this list in sync across pages so "current stage" highlighting stays consistent.
export const SALES_STAGES = [
  {
    key: "enquiry",
    title: "1. Enquiry",
    subtitle: "Customer shares what they need",
    icon: ClipboardList,
    color: "blue",
  },
  {
    key: "quotation",
    title: "2. Quotation",
    subtitle: "We send pricing & terms",
    icon: FileText,
    color: "purple",
  },
  {
    key: "order",
    title: "3. Sales Order",
    subtitle: "Customer confirms the order",
    icon: ShoppingCart,
    color: "green",
  },
  {
    key: "production",
    title: "4. Production & Delivery",
    subtitle: "We make it & ship it out",
    icon: Truck,
    color: "orange",
  },
];

/**
 * SalesJourney
 * A colorful, always-visible map of where a customer order stands.
 *
 * Props:
 * - activeStage: "enquiry" | "quotation" | "order" | "production"
 *     Highlights the current stage and marks earlier ones as done.
 *     Leave undefined to show all stages as neutral (e.g. on the main dashboard).
 * - counts: { enquiry, quotation, order, production } — optional numbers shown as badges
 * - title / subtitle: optional heading above the strip
 */
function SalesJourney({ activeStage, counts, title, subtitle }) {
  const activeIndex = SALES_STAGES.findIndex((s) => s.key === activeStage);

  return (
    <div className="sales-journey">
      {(title || subtitle) && (
        <div className="sales-journey-heading">
          {title && <h3>{title}</h3>}
          {subtitle && <p>{subtitle}</p>}
        </div>
      )}

      <div className="sales-journey-track">
        {SALES_STAGES.map((stage, index) => {
          const Icon = stage.icon;

          const state =
            activeIndex === -1
              ? "neutral"
              : index < activeIndex
              ? "done"
              : index === activeIndex
              ? "active"
              : "upcoming";

          const count = counts?.[stage.key];

          return (
            <React.Fragment key={stage.key}>
              <div className={`sales-journey-node ${stage.color} ${state}`}>
                <div className="sales-journey-icon">
                  {state === "done" ? <Check size={18} /> : <Icon size={18} />}
                  {typeof count === "number" && (
                    <span className="sales-journey-badge">{count}</span>
                  )}
                </div>

                <div className="sales-journey-text">
                  <strong>{stage.title}</strong>
                  <span>{stage.subtitle}</span>
                </div>
              </div>

              {index < SALES_STAGES.length - 1 && (
                <div
                  className={`sales-journey-connector ${
                    activeIndex !== -1 && index < activeIndex ? "done" : ""
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

export default SalesJourney;