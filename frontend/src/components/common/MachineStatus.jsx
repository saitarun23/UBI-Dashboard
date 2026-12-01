import React from "react";

import "./MachineStatus.css";

const machines = [
  {
    name: "Rotogravure Printing",
    status: "Running",
  },

  {
    name: "Lamination Machine",
    status: "Maintenance",
  },

  {
    name: "Slitting Machine",
    status: "Idle",
  },

  {
    name: "Pouching Machine",
    status: "Running",
  },
];

function MachineStatus() {
  return (
    <div className="machine-card">
      <h3>Machine Status</h3>

      {machines.map((machine, index) => (
        <div className="machine-row" key={index}>
          <div>
            <h4>{machine.name}</h4>

            <p>Production Line</p>
          </div>

          <span className={machine.status.toLowerCase()}>{machine.status}</span>
        </div>
      ))}
    </div>
  );
}

export default MachineStatus;
