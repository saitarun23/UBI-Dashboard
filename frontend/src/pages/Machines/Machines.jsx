import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Factory,
  Plus,
  Search,
  Filter,
  Settings,
  Eye,
  Pencil,
  MoreVertical,
  PlayCircle,
  PauseCircle,
  Wrench,
  AlertTriangle,
  Clock3,
  Gauge,
  X,
  Trash2,
  MapPin,
} from "lucide-react";

import "./Machines.css";

const initialMachines = [
  {
    id: 1,
    code: "MCH-ROT-001",
    name: "Rotogravure Printing Machine",
    department: "Printing",
    type: "Rotogravure",
    location: "Production Floor - A",
    status: "Running",
    job: "JOB-2026-0812",
    operator: "Ravi Kumar",
    utilization: 92,
    hours: 18.4,
    maintenance: "18 Aug 2026",
  },
  {
    id: 2,
    code: "MCH-LAM-001",
    name: "Solventless Lamination Machine",
    department: "Lamination",
    type: "Laminator",
    location: "Production Floor - B",
    status: "Running",
    job: "JOB-2026-0815",
    operator: "Suresh Rao",
    utilization: 87,
    hours: 16.8,
    maintenance: "22 Aug 2026",
  },
  {
    id: 3,
    code: "MCH-SLT-001",
    name: "High Speed Slitting Machine",
    department: "Slitting",
    type: "Slitter",
    location: "Production Floor - C",
    status: "Running",
    job: "JOB-2026-0817",
    operator: "Arun Kumar",
    utilization: 79,
    hours: 14.6,
    maintenance: "25 Aug 2026",
  },
  {
    id: 4,
    code: "MCH-PCH-001",
    name: "Automatic Pouch Making Machine",
    department: "Pouch Making",
    type: "Pouch Maker",
    location: "Production Floor - D",
    status: "Idle",
    job: "-",
    operator: "Mahesh",
    utilization: 68,
    hours: 11.2,
    maintenance: "12 Aug 2026",
  },
  {
    id: 5,
    code: "MCH-ROT-002",
    name: "8 Color Rotogravure Press",
    department: "Printing",
    type: "Rotogravure",
    location: "Production Floor - A",
    status: "Repair",
    job: "-",
    operator: "-",
    utilization: 61,
    hours: 9.5,
    maintenance: "Today",
  },
  {
    id: 6,
    code: "MCH-LAM-002",
    name: "Dry Lamination Machine",
    department: "Lamination",
    type: "Laminator",
    location: "Production Floor - B",
    status: "Stopped",
    job: "-",
    operator: "-",
    utilization: 54,
    hours: 7.8,
    maintenance: "30 Aug 2026",
  },
  {
    id: 7,
    code: "MCH-SLT-002",
    name: "Precision Slitting Machine",
    department: "Slitting",
    type: "Slitter",
    location: "Production Floor - C",
    status: "Running",
    job: "JOB-2026-0820",
    operator: "Venkatesh",
    utilization: 84,
    hours: 15.1,
    maintenance: "28 Aug 2026",
  },
  {
    id: 8,
    code: "MCH-PCH-002",
    name: "Stand-Up Pouch Machine",
    department: "Pouch Making",
    type: "Pouch Maker",
    location: "Production Floor - D",
    status: "Idle",
    job: "Next: JOB-2026-0822",
    operator: "Prasad",
    utilization: 72,
    hours: 10.4,
    maintenance: "20 Aug 2026",
  },
];

const DEPARTMENTS = ["Printing", "Lamination", "Slitting", "Pouch Making"];
const STATUSES = ["Running", "Idle", "Repair", "Stopped"];

const DEPT_CLASS = {
  Printing: "dept-blue",
  Lamination: "dept-teal",
  Slitting: "dept-orange",
  "Pouch Making": "dept-pink",
};

const emptyForm = {
  name: "",
  code: "",
  department: "Printing",
  type: "",
  location: "",
  status: "Idle",
  job: "",
  operator: "",
  utilization: "",
  hours: "",
  maintenance: "",
};

function Machines() {
  const [machineList, setMachineList] = useState(initialMachines);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [status, setStatus] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [viewItem, setViewItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [menuOpenId, setMenuOpenId] = useState(null);

  const departments = [
    "All",
    ...new Set(machineList.map((machine) => machine.department)),
  ];

  const filteredMachines = useMemo(() => {
    return machineList.filter((machine) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        machine.code.toLowerCase().includes(searchText) ||
        machine.name.toLowerCase().includes(searchText) ||
        machine.type.toLowerCase().includes(searchText) ||
        machine.department.toLowerCase().includes(searchText);

      const matchesDepartment =
        department === "All" || machine.department === department;

      const matchesStatus = status === "All" || machine.status === status;

      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [machineList, search, department, status]);

  const running = machineList.filter((m) => m.status === "Running").length;
  const idle = machineList.filter((m) => m.status === "Idle").length;
  const repair = machineList.filter((m) => m.status === "Repair").length;
  const stopped = machineList.filter((m) => m.status === "Stopped").length;

  const averageUtilization = machineList.length
    ? Math.round(
        machineList.reduce((sum, m) => sum + Number(m.utilization || 0), 0) /
          machineList.length,
      )
    : 0;

  const getStatusIcon = (machineStatus) => {
    switch (machineStatus) {
      case "Running":
        return <PlayCircle size={15} />;
      case "Idle":
        return <PauseCircle size={15} />;
      case "Repair":
        return <Wrench size={15} />;
      default:
        return <AlertTriangle size={15} />;
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setFormErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = "Enter machine name";
    if (!formData.code.trim()) errors.code = "Enter a machine code";
    if (!formData.type.trim()) errors.type = "Enter machine type";
    if (!formData.location.trim()) errors.location = "Enter a location";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const openCreateForm = () => {
    setEditId(null);
    setFormData(emptyForm);
    setFormErrors({});
    setShowForm(true);
  };

  const openEditForm = (machine) => {
    setMenuOpenId(null);
    setEditId(machine.id);
    setFormData({
      name: machine.name,
      code: machine.code,
      department: machine.department,
      type: machine.type,
      location: machine.location,
      status: machine.status,
      job: machine.job,
      operator: machine.operator,
      utilization: machine.utilization,
      hours: machine.hours,
      maintenance: machine.maintenance,
    });
    setFormErrors({});
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
    setFormData(emptyForm);
    setFormErrors({});
  };

  const submitForm = (event) => {
    event.preventDefault();
    if (!validate()) return;

    if (editId) {
      setMachineList((previous) =>
        previous.map((m) =>
          m.id === editId
            ? {
                ...m,
                ...formData,
                utilization: Number(formData.utilization || 0),
                hours: Number(formData.hours || 0),
              }
            : m,
        ),
      );
    } else {
      const newMachine = {
        id: Date.now(),
        ...formData,
        job: formData.job || "-",
        operator: formData.operator || "-",
        utilization: Number(formData.utilization || 0),
        hours: Number(formData.hours || 0),
        maintenance: formData.maintenance || "-",
      };
      setMachineList((previous) => [newMachine, ...previous]);
    }

    closeForm();
  };

  const itemToDelete = machineList.find((m) => m.id === deleteId);

  const confirmDelete = () => {
    setMachineList((previous) => previous.filter((m) => m.id !== deleteId));
    setDeleteId(null);
  };

  const markRepair = (id) => {
    setMachineList((previous) =>
      previous.map((m) =>
        m.id === id ? { ...m, status: "Repair", job: "-" } : m,
      ),
    );
    setMenuOpenId(null);
  };

  return (
    <div className="machines-page">
      {/* Header */}
      <div className="machines-header">
        <div className="machines-title">
          <div className="machines-title-icon">
            <Factory size={27} />
          </div>

          <div>
            <h1>Machine Master</h1>
            <p>
              Monitor production machines, utilization and maintenance status
            </p>
          </div>
        </div>

        <button className="add-machine-btn" onClick={openCreateForm}>
          <Plus size={18} />
          Add Machine
        </button>
      </div>

      {/* Statistics */}
      <div className="machine-stats">
        <div className="machine-stat-card blue">
          <div className="machine-stat-icon">
            <Factory size={21} />
          </div>
          <div>
            <span>Total Machines</span>
            <strong>{machineList.length}</strong>
            <small>Registered machines</small>
          </div>
        </div>

        <div className="machine-stat-card green">
          <div className="machine-stat-icon">
            <PlayCircle size={21} />
          </div>
          <div>
            <span>Running</span>
            <strong>{running}</strong>
            <small>Currently producing</small>
          </div>
        </div>

        <div className="machine-stat-card orange">
          <div className="machine-stat-icon">
            <Wrench size={21} />
          </div>
          <div>
            <span>Repair</span>
            <strong>{repair}</strong>
            <small>Service required</small>
          </div>
        </div>

        <div className="machine-stat-card purple">
          <div className="machine-stat-icon">
            <Gauge size={21} />
          </div>
          <div>
            <span>Avg. Utilization</span>
            <strong>{averageUtilization}%</strong>
            <small>Across all machines</small>
          </div>
        </div>
      </div>

      {/* Live Status */}
      <div className="machine-status-overview">
        <div className="machine-status-heading">
          <div>
            <h2>Machine Status</h2>
            <p>Current production floor overview</p>
          </div>

          <span className="live-indicator">
            <i></i>
            Live Status
          </span>
        </div>

        <div className="status-summary">
          <div className="status-summary-item running">
            <PlayCircle />
            <div>
              <strong>{running}</strong>
              <span>Running</span>
            </div>
          </div>

          <div className="status-summary-item idle">
            <PauseCircle />
            <div>
              <strong>{idle}</strong>
              <span>Idle</span>
            </div>
          </div>

          <div className="status-summary-item repair">
            <Wrench />
            <div>
              <strong>{repair}</strong>
              <span>Repair</span>
            </div>
          </div>

          <div className="status-summary-item stopped">
            <AlertTriangle />
            <div>
              <strong>{stopped}</strong>
              <span>Stopped</span>
            </div>
          </div>
        </div>
      </div>

      {/* Machine Table */}
      <div className="machines-table-card">
        <div className="machines-toolbar">
          <div>
            <h2>Machine Register</h2>
            <p>{filteredMachines.length} machines displayed</p>
          </div>

          <div className="machine-actions">
            <div className="machine-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search machine..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search machines"
              />
            </div>

            <div className="machine-filter">
              <Filter size={17} />
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                aria-label="Filter by department"
              >
                {departments.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <select
              className="machine-status-filter"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="All">All Status</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="machines-table-wrapper">
          <table className="machines-table">
            <thead>
              <tr>
                <th>Machine</th>
                <th>Department</th>
                <th>Type</th>
                <th>Location</th>
                <th>Current Job</th>
                <th>Operator</th>
                <th>Utilization</th>
                <th>Status</th>
                <th>Maintenance</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredMachines.map((machine) => (
                <tr key={machine.id}>
                  <td>
                    <div className="machine-name-cell">
                      <div className="machine-mini-icon">
                        <Factory size={18} />
                      </div>

                      <div>
                        <strong>{machine.name}</strong>
                        <span>{machine.code}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span
                      className={`department-text ${DEPT_CLASS[machine.department] || ""}`}
                    >
                      {machine.department}
                    </span>
                  </td>

                  <td>
                    <span className="machine-type">{machine.type}</span>
                  </td>

                  <td>
                    <span className="location-text">
                      <MapPin size={12} />
                      {machine.location}
                    </span>
                  </td>

                  <td>
                    <span className="job-text">{machine.job}</span>
                  </td>

                  <td>
                    <span className="operator-text">{machine.operator}</span>
                  </td>

                  <td>
                    <div className="utilization-cell">
                      <div className="utilization-top">
                        <strong>{machine.utilization}%</strong>
                        <span>{machine.hours}h</span>
                      </div>

                      <div className="utilization-bar">
                        <div style={{ width: `${machine.utilization}%` }} />
                      </div>
                    </div>
                  </td>

                  <td>
                    <span
                      className={`machine-status ${machine.status.toLowerCase()}`}
                    >
                      {getStatusIcon(machine.status)}
                      {machine.status}
                    </span>
                  </td>

                  <td>
                    <div className="maintenance-cell">
                      <Clock3 size={14} />
                      <span>{machine.maintenance}</span>
                    </div>
                  </td>

                  <td>
                    <div className="machine-row-actions">
                      <button
                        className="machine-action view"
                        title="View Machine"
                        aria-label={`View ${machine.name}`}
                        onClick={() => setViewItem(machine)}
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        className="machine-action edit"
                        title="Edit Machine"
                        aria-label={`Edit ${machine.name}`}
                        onClick={() => openEditForm(machine)}
                      >
                        <Pencil size={16} />
                      </button>

                      <div className="machine-more-wrap">
                        <button
                          className="machine-action more"
                          title="More"
                          aria-label={`More actions for ${machine.name}`}
                          onClick={() =>
                            setMenuOpenId(
                              menuOpenId === machine.id ? null : machine.id,
                            )
                          }
                        >
                          <MoreVertical size={16} />
                        </button>

                        {menuOpenId === machine.id && (
                          <>
                            <div
                              className="machine-menu-backdrop"
                              onClick={() => setMenuOpenId(null)}
                            />
                            <div className="machine-menu">
                              <button
                                onClick={() => markRepair(machine.id)}
                              >
                                <Wrench size={13} />
                                Mark as Repair
                              </button>
                              <button
                                className="danger"
                                onClick={() => {
                                  setDeleteId(machine.id);
                                  setMenuOpenId(null);
                                }}
                              >
                                <Trash2 size={13} />
                                Delete Machine
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredMachines.length === 0 && (
            <div className="machines-empty">
              <Factory size={42} />
              <h3>No machines found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          )}
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {showForm &&
        createPortal(
          <div className="machine-modal-overlay" onClick={closeForm}>
            <div className="machine-modal" onClick={(e) => e.stopPropagation()}>
              <div className="machine-modal-header">
                <div>
                  <h2>{editId ? "Edit Machine" : "Add New Machine"}</h2>
                  <p>Register a machine on the production floor.</p>
                </div>
                <button
                  className="machine-modal-close"
                  onClick={closeForm}
                  aria-label="Close"
                >
                  <X size={19} />
                </button>
              </div>

              <form onSubmit={submitForm} noValidate>
                <div className="machine-form-section">
                  <h3>Machine Details</h3>
                  <div className="machine-form-grid">
                    <div className="machine-form-group">
                      <label>
                        Machine Name <span>*</span>
                      </label>
                      <input
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="e.g. Rotogravure Printing Machine"
                        className={formErrors.name ? "field-error" : ""}
                      />
                      {formErrors.name && (
                        <small className="error-text">{formErrors.name}</small>
                      )}
                    </div>

                    <div className="machine-form-group">
                      <label>
                        Machine Code <span>*</span>
                      </label>
                      <input
                        name="code"
                        value={formData.code}
                        onChange={handleChange}
                        placeholder="e.g. MCH-ROT-003"
                        className={formErrors.code ? "field-error" : ""}
                      />
                      {formErrors.code && (
                        <small className="error-text">{formErrors.code}</small>
                      )}
                    </div>

                    <div className="machine-form-group">
                      <label>Department</label>
                      <select
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d}>{d}</option>
                        ))}
                      </select>
                    </div>

                    <div className="machine-form-group">
                      <label>
                        Type <span>*</span>
                      </label>
                      <input
                        name="type"
                        value={formData.type}
                        onChange={handleChange}
                        placeholder="e.g. Rotogravure"
                        className={formErrors.type ? "field-error" : ""}
                      />
                      {formErrors.type && (
                        <small className="error-text">{formErrors.type}</small>
                      )}
                    </div>

                    <div className="machine-form-group">
                      <label>
                        Location <span>*</span>
                      </label>
                      <input
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="e.g. Production Floor - A"
                        className={formErrors.location ? "field-error" : ""}
                      />
                      {formErrors.location && (
                        <small className="error-text">
                          {formErrors.location}
                        </small>
                      )}
                    </div>

                    <div className="machine-form-group">
                      <label>Status</label>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                      >
                        {STATUSES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="machine-form-section">
                  <h3>Operations</h3>
                  <div className="machine-form-grid">
                    <div className="machine-form-group">
                      <label>Operator</label>
                      <input
                        name="operator"
                        value={formData.operator}
                        onChange={handleChange}
                        placeholder="Assigned operator"
                      />
                    </div>

                    <div className="machine-form-group">
                      <label>Current Job</label>
                      <input
                        name="job"
                        value={formData.job}
                        onChange={handleChange}
                        placeholder="e.g. JOB-2026-0830"
                      />
                    </div>

                    <div className="machine-form-group">
                      <label>Utilization (%)</label>
                      <input
                        type="number"
                        name="utilization"
                        min="0"
                        max="100"
                        value={formData.utilization}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="machine-form-group">
                      <label>Run Hours (today)</label>
                      <input
                        type="number"
                        name="hours"
                        min="0"
                        step="0.1"
                        value={formData.hours}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="machine-form-group">
                      <label>Next Maintenance</label>
                      <input
                        name="maintenance"
                        value={formData.maintenance}
                        onChange={handleChange}
                        placeholder="e.g. 30 Aug 2026"
                      />
                    </div>
                  </div>
                </div>

                <div className="machine-modal-footer">
                  <button
                    type="button"
                    className="machine-cancel"
                    onClick={closeForm}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="machine-save">
                    <Factory size={16} />
                    {editId ? "Save Changes" : "Add Machine"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {/* VIEW MODAL */}
      {viewItem &&
        createPortal(
          <div
            className="machine-modal-overlay"
            onClick={() => setViewItem(null)}
          >
            <div
              className="machine-modal machine-view-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="machine-modal-header">
                <div>
                  <h2>{viewItem.name}</h2>
                  <p>{viewItem.code}</p>
                </div>
                <button
                  className="machine-modal-close"
                  onClick={() => setViewItem(null)}
                  aria-label="Close"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="machine-view-grid">
                <div className="machine-view-row">
                  <span>Department</span>
                  <strong>{viewItem.department}</strong>
                </div>
                <div className="machine-view-row">
                  <span>Type</span>
                  <strong>{viewItem.type}</strong>
                </div>
                <div className="machine-view-row">
                  <span>Location</span>
                  <strong>{viewItem.location}</strong>
                </div>
                <div className="machine-view-row">
                  <span>Status</span>
                  <span
                    className={`machine-status ${viewItem.status.toLowerCase()}`}
                  >
                    {getStatusIcon(viewItem.status)}
                    {viewItem.status}
                  </span>
                </div>
                <div className="machine-view-row">
                  <span>Operator</span>
                  <strong>{viewItem.operator}</strong>
                </div>
                <div className="machine-view-row">
                  <span>Current Job</span>
                  <strong>{viewItem.job}</strong>
                </div>
                <div className="machine-view-row">
                  <span>Utilization</span>
                  <strong>
                    {viewItem.utilization}% ({viewItem.hours}h today)
                  </strong>
                </div>
                <div className="machine-view-row">
                  <span>Next Maintenance</span>
                  <strong>{viewItem.maintenance}</strong>
                </div>
              </div>

              <div className="machine-modal-footer">
                <button
                  className="machine-cancel"
                  onClick={() => setViewItem(null)}
                >
                  Close
                </button>
                <button
                  className="machine-save"
                  onClick={() => {
                    openEditForm(viewItem);
                    setViewItem(null);
                  }}
                >
                  <Pencil size={16} />
                  Edit Machine
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* DELETE CONFIRM MODAL */}
      {deleteId &&
        createPortal(
          <div
            className="machine-modal-overlay"
            onClick={() => setDeleteId(null)}
          >
            <div
              className="machine-modal machine-confirm-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="machine-confirm-icon">
                <AlertTriangle size={22} />
              </div>
              <h3>Delete this machine?</h3>
              <p>
                {itemToDelete?.code} — {itemToDelete?.name} will be permanently
                removed. This can&rsquo;t be undone.
              </p>
              <div className="machine-modal-footer center">
                <button
                  className="machine-cancel"
                  onClick={() => setDeleteId(null)}
                >
                  Cancel
                </button>
                <button className="machine-danger" onClick={confirmDelete}>
                  <Trash2 size={16} />
                  Delete Machine
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

export default Machines;