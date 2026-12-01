import React from "react";

import {
  ShieldCheck,
  CheckCircle,
  XCircle,
  Package,
  User,
  ClipboardCheck,
} from "lucide-react";

import "./ProductionControlPage.css";

const inspections = [
  {
    batch: "QC-2026-001",
    product: "Coffee Standup Pouch",
    checks: "Print + Lamination + Seal",
    inspector: "Ramesh",
    status: "Approved",
  },

  {
    batch: "QC-2026-002",
    product: "Rice Packaging Pouch",
    checks: "Print + Size Accuracy",
    inspector: "Suresh",
    status: "Pending",
  },

  {
    batch: "QC-2026-003",
    product: "Snack Wrapper",
    checks: "Lamination Strength",
    inspector: "Kiran",
    status: "Rejected",
  },
];

function ProductionControlPage() {
  return (
    <div className="qc-page">
      <div className="qc-header">
        <div>
          <h1>Quality Control Center</h1>

          <p>Product inspection and approval management</p>
        </div>

        <div className="qc-icon">
          <ShieldCheck />
        </div>
      </div>

      <div className="qc-summary">
        <div>
          <ClipboardCheck />

          <h3>45</h3>

          <p>Total Inspections</p>
        </div>

        <div>
          <CheckCircle />

          <h3>38</h3>

          <p>Approved</p>
        </div>

        <div>
          <XCircle />

          <h3>7</h3>

          <p>Rejected</p>
        </div>
      </div>

      <div className="inspection-table">
        <h2>Inspection Batches</h2>

        {inspections.map((item, index) => (
          <div className="qc-card" key={index}>
            <div className="qc-card-top">
              <div>
                <span>{item.batch}</span>

                <h3>{item.product}</h3>
              </div>

              <div
                className={
                  item.status === "Approved"
                    ? "approved"
                    : item.status === "Rejected"
                      ? "rejected"
                      : "pending"
                }
              >
                {item.status}
              </div>
            </div>

            <div className="qc-details">
              <p>
                <Package />
                {item.checks}
              </p>

              <p>
                <User />
                Inspector:
                {item.inspector}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProductionControlPage;
