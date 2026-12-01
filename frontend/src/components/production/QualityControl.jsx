import React from "react";

import {
  CheckCircle,
  XCircle,
  Clock,
  ShieldCheck,
  PackageCheck,
} from "lucide-react";

import "./QualityControl.css";

const inspections = [
  {
    product: "Coffee Packaging Pouch",
    batch: "FG-2026-081",
    print: "Passed",
    lamination: "Passed",
    size: "Passed",
    status: "Approved",
  },
  {
    product: "Rice Packaging Roll",
    batch: "FG-2026-090",
    print: "Passed",
    lamination: "Pending",
    size: "Pending",
    status: "Inspection",
  },
  {
    product: "Snack Wrapper",
    batch: "FG-2026-095",
    print: "Failed",
    lamination: "Passed",
    size: "Failed",
    status: "Rejected",
  },
];

const checkClass = (value) => {
  if (value === "Passed") return "ok";
  if (value === "Failed") return "bad";
  return "pending";
};

function QualityControl() {
  return (
    <section className="qc-card">
      <div className="qc-header">
        <div>
          <h2>Quality Control Center</h2>
          <p>Monitor product inspection and approval process</p>
        </div>

        <div className="qc-icon">
          <ShieldCheck size={22} />
        </div>
      </div>

      <div className="qc-summary">
        <div className="qc-stat passed">
          <CheckCircle size={22} />
          <h3>128</h3>
          <p>Passed Batches</p>
        </div>

        <div className="qc-stat pending">
          <Clock size={22} />
          <h3>12</h3>
          <p>Pending QC</p>
        </div>

        <div className="qc-stat failed">
          <XCircle size={22} />
          <h3>5</h3>
          <p>Rejected</p>
        </div>
      </div>

      <div className="qc-inspection-list">
        <h3>Recent Inspections</h3>

        {inspections.map((item, index) => (
          <div className="qc-inspection-card" key={index}>
            <div className="qc-product-info">
              <h4>{item.product}</h4>
              <p>Batch: {item.batch}</p>
            </div>

            <div className="qc-checks">
              <span className={checkClass(item.print)}>
                <PackageCheck size={13} />
                Print {item.print}
              </span>

              <span className={checkClass(item.lamination)}>
                <PackageCheck size={13} />
                Lamination {item.lamination}
              </span>

              <span className={checkClass(item.size)}>
                <PackageCheck size={13} />
                Size {item.size}
              </span>
            </div>

            <div
              className={`qc-result ${
                item.status === "Approved"
                  ? "approved"
                  : item.status === "Rejected"
                    ? "rejected"
                    : "inspection"
              }`}
            >
              {item.status}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default QualityControl;