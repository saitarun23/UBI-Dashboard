import React from "react";

import {
  Boxes,
  Printer,
  Layers,
  Scissors,
  Factory,
  PackageCheck,
  Check,
} from "lucide-react";

import "./ProductionPipeline.css";

const pipelineData = [
  {
    step: 1,
    title: "Raw Materials",
    description: "Film, ink & adhesive issued to production",
    status: "Completed",
    progress: 100,
    icon: <Boxes size={20} />,
  },
  {
    step: 2,
    title: "Printing",
    description: "Rotogravure printing process",
    status: "Running",
    progress: 90,
    icon: <Printer size={20} />,
  },
  {
    step: 3,
    title: "Lamination",
    description: "Film bonding process",
    status: "Running",
    progress: 75,
    icon: <Layers size={20} />,
  },
  {
    step: 4,
    title: "Slitting",
    description: "Roll cutting to width",
    status: "Running",
    progress: 60,
    icon: <Scissors size={20} />,
  },
  {
    step: 5,
    title: "Pouch Making",
    description: "Final pouch / bag production",
    status: "Running",
    progress: 40,
    icon: <Factory size={20} />,
  },
  {
    step: 6,
    title: "Finished Goods",
    description: "Quality checked, ready for dispatch",
    status: "Pending",
    progress: 20,
    icon: <PackageCheck size={20} />,
  },
];

function ProductionPipeline() {
  return (
    <div className="pp-card">
      <div className="pp-heading">
        <h2>Production Pipeline</h2>
        <p>Live, step-by-step flow from raw material to finished goods</p>
      </div>

      <div className="pp-steps">
        {pipelineData.map((item, index) => (
          <React.Fragment key={item.step}>
            <div className={`pp-step ${item.status.toLowerCase()}`}>
              <div className="pp-step-marker">
                {item.status === "Completed" ? (
                  <Check size={18} />
                ) : (
                  item.icon
                )}
              </div>

              <div className="pp-step-body">
                <div className="pp-step-top">
                  <div>
                    <span className="pp-step-number">Step {item.step}</span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>

                  <span className={`pp-status-pill ${item.status.toLowerCase()}`}>
                    {item.status}
                  </span>
                </div>

                <div className="pp-progress-row">
                  <div className="pp-progress-track">
                    <div
                      className={`pp-progress-fill ${item.status.toLowerCase()}`}
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                  <strong>{item.progress}%</strong>
                </div>
              </div>
            </div>

            {index < pipelineData.length - 1 && <div className="pp-connector" />}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

export default ProductionPipeline;