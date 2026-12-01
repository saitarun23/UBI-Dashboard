import React from "react";

import { Factory, User, Clock3, Package, Wrench, AlertCircle } from "lucide-react";

import "./MachineStatus.css";

const machines = [
  {
    id: "RG-01",
    name: "Rotogravure Machine",
    status: "Running",
    job: "Coffee Pouch Printing",
    operator: "Ramesh",
    shift: "Morning",
    output: "18,500 pcs",
    progress: 92,
  },
  {
    id: "LM-02",
    name: "Lamination Machine",
    status: "Maintenance",
    job: "Roller Replacement",
    operator: "Maintenance Team",
    shift: "Morning",
    output: "--",
    progress: 35,
  },
  {
    id: "SL-03",
    name: "Slitting Machine",
    status: "Waiting Material",
    job: "Rice Packaging Roll",
    operator: "Naresh",
    shift: "Morning",
    output: "2,300 pcs",
    progress: 15,
  },
  {
    id: "PM-04",
    name: "Pouch Making Machine",
    status: "Running",
    job: "Standup Pouch",
    operator: "Suresh",
    shift: "Evening",
    output: "12,700 pcs",
    progress: 76,
  },
];

const statusClass = (status) => {
  if (status === "Running") return "running";
  if (status === "Maintenance") return "maintenance";
  return "waiting";
};

function MachineStatus() {
  return (
    <section className="ms-board">
      <div className="ms-header">
        <div>
          <h2>Factory Operations Board</h2>
          <p>Live machine monitoring and production activity</p>
        </div>

        <div className="ms-count">
          <Factory size={18} />
          {machines.length} Machines
        </div>
      </div>

      <div className="ms-list">
        {machines.map((machine) => (
          <div key={machine.id} className={`ms-row ${statusClass(machine.status)}`}>
            <div className="ms-strip"></div>

            <div className="ms-main">
              <div className="ms-top">
                <div>
                  <span className="ms-code">{machine.id}</span>
                  <h3>{machine.name}</h3>
                  <p>{machine.job}</p>
                </div>

                <div className={`ms-status-badge ${statusClass(machine.status)}`}>
                  {machine.status}
                </div>
              </div>

              <div className="ms-progress">
                <div
                  className={`ms-progress-fill ${statusClass(machine.status)}`}
                  style={{ width: `${machine.progress}%` }}
                ></div>
              </div>

              <div className="ms-bottom">
                <span>
                  <User size={15} />
                  {machine.operator}
                </span>

                <span>
                  <Clock3 size={15} />
                  {machine.shift} Shift
                </span>

                <span>
                  <Package size={15} />
                  {machine.output}
                </span>

                <span>
                  {machine.status === "Maintenance" ? (
                    <Wrench size={15} />
                  ) : (
                    <AlertCircle size={15} />
                  )}
                  {machine.progress}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default MachineStatus;