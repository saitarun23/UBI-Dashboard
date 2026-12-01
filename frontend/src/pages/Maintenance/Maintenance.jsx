import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Wrench,
  Settings,
  AlertTriangle,
  CheckCircle,
  Clock,
  Plus,
  Search,
  Filter,
  CalendarDays,
  User,
  IndianRupee,
  X,
  Eye,
  Edit3,
  Trash2,
  Activity,
  ArrowUpDown,
  Gauge,
  ClipboardList,
  ShieldCheck,
  Save,
} from "lucide-react";

import "./Maintenance.css";

const initialMaintenance = [
  {
    id: "MNT-2026-0018",
    machine: "Rotogravure Printer RG-01",
    type: "Preventive",
    issue: "Cylinder alignment and lubrication",
    technician: "Ravi Kumar",
    scheduledDate: "2026-08-12",
    priority: "Medium",
    status: "Scheduled",
    cost: 28500,
  },
  {
    id: "MNT-2026-0017",
    machine: "Lamination Machine LM-02",
    type: "Preventive",
    issue: "Roller inspection and heater calibration",
    technician: "Suresh Kumar",
    scheduledDate: "2026-08-14",
    priority: "Low",
    status: "Scheduled",
    cost: 18500,
  },
  {
    id: "MNT-2026-0016",
    machine: "Slitting Machine SL-03",
    type: "Breakdown",
    issue: "Blade vibration during operation",
    technician: "Mahesh",
    scheduledDate: "2026-08-10",
    priority: "High",
    status: "In Progress",
    cost: 42000,
  },
  {
    id: "MNT-2026-0015",
    machine: "Pouch Making Machine PM-01",
    type: "Preventive",
    issue: "Temperature sensor inspection",
    technician: "Ravi Kumar",
    scheduledDate: "2026-08-18",
    priority: "Medium",
    status: "Scheduled",
    cost: 12000,
  },
  {
    id: "MNT-2026-0014",
    machine: "Rotogravure Printer RG-02",
    type: "Breakdown",
    issue: "Ink pump pressure fluctuation",
    technician: "Suresh Kumar",
    scheduledDate: "2026-08-08",
    priority: "Critical",
    status: "Overdue",
    cost: 65000,
  },
  {
    id: "MNT-2026-0013",
    machine: "Lamination Machine LM-01",
    type: "Preventive",
    issue: "Bearing and belt inspection",
    technician: "Mahesh",
    scheduledDate: "2026-08-05",
    priority: "Low",
    status: "Completed",
    cost: 18500,
  },
];

const MACHINES = [
  "Rotogravure Printer RG-01",
  "Rotogravure Printer RG-02",
  "Lamination Machine LM-01",
  "Lamination Machine LM-02",
  "Slitting Machine SL-03",
  "Pouch Making Machine PM-01",
];

const TECHNICIANS = ["Ravi Kumar", "Suresh Kumar", "Mahesh"];

const emptyForm = {
  machine: "",
  type: "Preventive",
  issue: "",
  technician: "",
  scheduledDate: "",
  priority: "Medium",
  cost: "",
};

function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/* Semi-circular gauge for overall machine health — kept as the module's signature element */
function HealthGauge({ percent }) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = 70;
  const circumference = Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);
  const needleRotation = (clamped / 100) * 180 - 90;
  const tone = clamped >= 80 ? "good" : clamped >= 50 ? "warn" : "bad";

  return (
    <div className="health-gauge">
      <svg viewBox="0 0 180 100" className="health-gauge-svg">
        <path d="M 20 90 A 70 70 0 0 1 160 90" className="health-gauge-track" />
        <path
          d="M 20 90 A 70 70 0 0 1 160 90"
          className={`health-gauge-arc tone-${tone}`}
          style={{ strokeDasharray: circumference, strokeDashoffset: offset }}
        />
        <line
          x1="90"
          y1="90"
          x2="90"
          y2="30"
          className="health-gauge-needle"
          style={{ transform: `rotate(${needleRotation}deg)`, transformOrigin: "90px 90px" }}
        />
        <circle cx="90" cy="90" r="6" className="health-gauge-hub" />
      </svg>
      <div className="health-gauge-readout">
        <strong>{clamped}%</strong>
        <span>overall health</span>
      </div>
    </div>
  );
}

function Maintenance() {
  const [maintenance, setMaintenance] = useState(initialMaintenance);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [machineFilter, setMachineFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [editId, setEditId] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [sort, setSort] = useState({ key: "scheduledDate", dir: "asc" });

  const stats = useMemo(() => {
    return {
      scheduled: maintenance.filter((item) => item.status === "Scheduled").length,
      progress: maintenance.filter((item) => item.status === "In Progress").length,
      overdue: maintenance.filter((item) => item.status === "Overdue").length,
      completed: maintenance.filter((item) => item.status === "Completed").length,
      cost: maintenance.reduce((total, item) => total + Number(item.cost || 0), 0),
    };
  }, [maintenance]);

  const machineCount = useMemo(
    () => new Set(maintenance.map((item) => item.machine)).size,
    [maintenance]
  );

  const healthPercent = useMemo(() => {
    const openCritical = maintenance.filter(
      (item) => item.priority === "Critical" && item.status !== "Completed"
    ).length;
    const penalty = stats.overdue * 14 + stats.progress * 4 + openCritical * 6;
    return Math.max(15, Math.min(100, Math.round(100 - penalty)));
  }, [maintenance, stats]);

  const attentionNeeded =
    stats.overdue +
    maintenance.filter((item) => item.priority === "Critical" && item.status !== "Completed").length;

  const filteredMaintenance = useMemo(() => {
    const searchText = search.toLowerCase();

    const filtered = maintenance.filter((item) => {
      const matchesSearch =
        item.id.toLowerCase().includes(searchText) ||
        item.machine.toLowerCase().includes(searchText) ||
        item.technician.toLowerCase().includes(searchText) ||
        item.issue.toLowerCase().includes(searchText);

      const matchesStatus = statusFilter === "All" || item.status === statusFilter;
      const matchesPriority = priorityFilter === "All" || item.priority === priorityFilter;
      const matchesMachine = machineFilter === "All" || item.machine === machineFilter;

      return matchesSearch && matchesStatus && matchesPriority && matchesMachine;
    });

    const sorted = [...filtered].sort((a, b) => {
      const aVal = a[sort.key];
      const bVal = b[sort.key];
      if (aVal === bVal) return 0;
      const result = aVal > bVal ? 1 : -1;
      return sort.dir === "asc" ? result : -result;
    });

    return sorted;
  }, [maintenance, search, statusFilter, priorityFilter, machineFilter, sort]);

  const toggleSort = (key) => {
    setSort((previous) =>
      previous.key === key ? { key, dir: previous.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }
    );
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setFormErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const validate = () => {
    const errors = {};
    if (!formData.machine) errors.machine = "Select a machine";
    if (!formData.issue.trim()) errors.issue = "Describe the work required";
    if (!formData.technician) errors.technician = "Assign a technician";
    if (!formData.scheduledDate) errors.scheduledDate = "Pick a date";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const openCreateForm = () => {
    setEditId(null);
    setFormData(emptyForm);
    setFormErrors({});
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditId(item.id);
    setFormData({
      machine: item.machine,
      type: item.type,
      issue: item.issue,
      technician: item.technician,
      scheduledDate: item.scheduledDate,
      priority: item.priority,
      cost: item.cost,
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
      setMaintenance((previous) =>
        previous.map((item) =>
          item.id === editId ? { ...item, ...formData, cost: Number(formData.cost || 0) } : item
        )
      );
    } else {
      const newId = `MNT-2026-${String(maintenance.length + 19).padStart(4, "0")}`;
      const newRecord = {
        id: newId,
        ...formData,
        status: "Scheduled",
        cost: Number(formData.cost || 0),
      };
      setMaintenance((previous) => [newRecord, ...previous]);
    }

    closeForm();
  };

  const confirmDelete = () => {
    setMaintenance((previous) => previous.filter((item) => item.id !== deleteId));
    setDeleteId(null);
  };

  const startMaintenance = (id) => {
    setMaintenance((previous) =>
      previous.map((item) => (item.id === id ? { ...item, status: "In Progress" } : item))
    );
  };

  const completeMaintenance = (id) => {
    setMaintenance((previous) =>
      previous.map((item) => (item.id === id ? { ...item, status: "Completed" } : item))
    );
  };

  const itemToDelete = maintenance.find((item) => item.id === deleteId);

  const columns = [
    { key: "id", label: "Maintenance ID" },
    { key: "machine", label: "Machine" },
    { key: "type", label: "Type" },
    { key: "issue", label: "Issue / Work", sortable: false },
    { key: "technician", label: "Technician" },
    { key: "scheduledDate", label: "Scheduled Date" },
    { key: "priority", label: "Priority" },
    { key: "cost", label: "Cost" },
    { key: "status", label: "Status" },
  ];

  return (
    <div className="maintenance-page">
      {/* =====================================
          HEADER
      ====================================== */}

      <div className="maintenance-header">
        <div className="maintenance-title">
          <div className="maintenance-main-icon">
            <Wrench size={27} />
          </div>

          <div>
            <h1>Maintenance</h1>
            <p>Track machine health, service schedules and breakdown response</p>
          </div>
        </div>

        <button className="create-maintenance-btn" onClick={openCreateForm}>
          <Plus size={18} />
          New Maintenance
        </button>
      </div>

      {/* =====================================
          STATISTICS
      ====================================== */}

      <div className="mnt-stats">
        <div className="mnt-stat-card blue">
          <div className="mnt-stat-glow" />
          <div className="mnt-stat-icon">
            <CalendarDays size={21} />
          </div>
          <div className="mnt-stat-body">
            <span>Scheduled</span>
            <strong>{stats.scheduled}</strong>
            <small>Upcoming maintenance</small>
          </div>
        </div>

        <div className="mnt-stat-card purple">
          <div className="mnt-stat-glow" />
          <div className="mnt-stat-icon">
            <Activity size={21} />
          </div>
          <div className="mnt-stat-body">
            <span>In Progress</span>
            <strong>{stats.progress}</strong>
            <small>Currently being serviced</small>
          </div>
        </div>

        <div className="mnt-stat-card rose">
          <div className="mnt-stat-glow" />
          <div className="mnt-stat-icon">
            <AlertTriangle size={21} />
          </div>
          <div className="mnt-stat-body">
            <span>Overdue</span>
            <strong>{stats.overdue}</strong>
            <small>Requires attention</small>
          </div>
        </div>

        <div className="mnt-stat-card green">
          <div className="mnt-stat-glow" />
          <div className="mnt-stat-icon">
            <CheckCircle size={21} />
          </div>
          <div className="mnt-stat-body">
            <span>Completed</span>
            <strong>{stats.completed}</strong>
            <small>Maintenance completed</small>
          </div>
        </div>
      </div>

      {/* =====================================
          MAINTENANCE PIPELINE
      ====================================== */}

      <div className="mnt-pipeline">
        <div className="mnt-pipeline-heading">
          <div>
            <h2>Maintenance Pipeline</h2>
            <p>Every request moves through the same four checkpoints</p>
          </div>
        </div>

        <div className="mnt-pipeline-flow">
          <div className="mnt-pipeline-step completed">
            <div className="mnt-pipeline-number">
              <ClipboardList size={18} />
            </div>
            <div>
              <strong>Request Raised</strong>
              <span>Issue reported</span>
            </div>
          </div>

          <div className="mnt-pipeline-line completed-line"></div>

          <div className="mnt-pipeline-step current">
            <div className="mnt-pipeline-number">
              <CalendarDays size={18} />
            </div>
            <div>
              <strong>Scheduled</strong>
              <span>Technician assigned</span>
            </div>
          </div>

          <div className="mnt-pipeline-line"></div>

          <div className="mnt-pipeline-step">
            <div className="mnt-pipeline-number">
              <Activity size={18} />
            </div>
            <div>
              <strong>In Progress</strong>
              <span>Service underway</span>
            </div>
          </div>

          <div className="mnt-pipeline-line"></div>

          <div className="mnt-pipeline-step">
            <div className="mnt-pipeline-number">
              <ShieldCheck size={18} />
            </div>
            <div>
              <strong>Completed &amp; Verified</strong>
              <span>Machine back in production</span>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================
          COST + MACHINE HEALTH
      ====================================== */}

      <div className="maintenance-overview">
        <div className="maintenance-cost-card">
          <div>
            <span>Maintenance Cost</span>
            <h2>₹{stats.cost.toLocaleString("en-IN")}</h2>
            <small>Total recorded maintenance cost</small>
          </div>
          <div className="maintenance-cost-icon">
            <IndianRupee />
          </div>
        </div>

        <div className="machine-health-card">
          <div className="machine-health-top">
            <div>
              <span>Machine Health</span>
              <div className="machine-health-icon">
                <Gauge size={16} />
              </div>
            </div>
          </div>
          <HealthGauge percent={healthPercent} />
          <div className="health-footer">
            <span>{machineCount} Machines</span>
            <strong>{attentionNeeded} require attention</strong>
          </div>
        </div>
      </div>

      {/* =====================================
          ALERT
      ====================================== */}

      {stats.overdue > 0 && (
        <div className="maintenance-alert">
          <div className="maintenance-alert-icon">
            <AlertTriangle />
          </div>
          <div>
            <strong>Maintenance Attention Required</strong>
            <p>
              {stats.overdue} machine maintenance{stats.overdue > 1 ? "s are" : " is"} overdue. Review
              the maintenance schedule immediately.
            </p>
          </div>
          <button onClick={() => setStatusFilter("Overdue")}>View Overdue</button>
        </div>
      )}

      {/* =====================================
          TABLE
      ====================================== */}

      <div className="maintenance-table-card">
        <div className="maintenance-toolbar">
          <div>
            <h2>Maintenance Schedule</h2>
            <p>{filteredMaintenance.length} records displayed</p>
          </div>

          <div className="maintenance-toolbar-actions">
            <div className="maintenance-search">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search machine, technician..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search maintenance records"
              />
            </div>

            <div className="maintenance-filter">
              <Filter size={14} />
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter by status"
              >
                <option value="All">All Status</option>
                <option value="Scheduled">Scheduled</option>
                <option value="In Progress">In Progress</option>
                <option value="Overdue">Overdue</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div className="maintenance-filter">
              <select
                value={priorityFilter}
                onChange={(event) => setPriorityFilter(event.target.value)}
                aria-label="Filter by priority"
              >
                <option value="All">All Priority</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="maintenance-filter machine-filter">
              <select
                value={machineFilter}
                onChange={(event) => setMachineFilter(event.target.value)}
                aria-label="Filter by machine"
              >
                <option value="All">All Machines</option>
                {MACHINES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="maintenance-table-wrapper">
          <table className="maintenance-table">
            <thead>
              <tr>
                {columns.map((col) => (
                  <th key={col.key}>
                    {col.sortable === false ? (
                      col.label
                    ) : (
                      <button className="sort-btn" onClick={() => toggleSort(col.key)}>
                        {col.label}
                        <ArrowUpDown size={11} />
                      </button>
                    )}
                  </th>
                ))}
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredMaintenance.length > 0 ? (
                filteredMaintenance.map((item) => (
                  <tr
                    key={item.id}
                    className={`mnt-row-${item.status.toLowerCase().replaceAll(" ", "-")} ${
                      item.priority === "Critical" ? "row-critical" : ""
                    }`}
                  >
                    <td>
                      <strong className="maintenance-id">{item.id}</strong>
                    </td>

                    <td>
                      <div className="machine-name">
                        <div className="machine-icon">
                          <Settings size={15} />
                        </div>
                        <strong>{item.machine}</strong>
                      </div>
                    </td>

                    <td>
                      <span className="maintenance-type">{item.type}</span>
                    </td>

                    <td>
                      <span className="maintenance-issue" title={item.issue}>
                        {item.issue}
                      </span>
                    </td>

                    <td>
                      <div className="technician">
                        <User size={14} />
                        {item.technician}
                      </div>
                    </td>

                    <td>
                      <div className="maintenance-date">
                        <CalendarDays size={14} />
                        {formatDate(item.scheduledDate)}
                      </div>
                    </td>

                    <td>
                      <span className={`priority ${item.priority.toLowerCase()}`}>{item.priority}</span>
                    </td>

                    <td>
                      <strong className="mono-value">₹{Number(item.cost).toLocaleString("en-IN")}</strong>
                    </td>

                    <td>
                      <span className={`maintenance-status ${item.status.toLowerCase().replaceAll(" ", "-")}`}>
                        {item.status === "Scheduled" && <Clock size={12} />}
                        {item.status === "In Progress" && <Activity size={12} />}
                        {item.status === "Overdue" && <AlertTriangle size={12} />}
                        {item.status === "Completed" && <CheckCircle size={12} />}
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <div className="maintenance-actions">
                        <button
                          className="view"
                          title="View details"
                          aria-label={`View ${item.id}`}
                          onClick={() => setViewItem(item)}
                        >
                          <Eye size={15} />
                        </button>

                        {item.status === "Scheduled" && (
                          <button
                            className="start"
                            title="Start maintenance"
                            aria-label={`Start ${item.id}`}
                            onClick={() => startMaintenance(item.id)}
                          >
                            <Activity size={15} />
                          </button>
                        )}

                        {item.status === "In Progress" && (
                          <button
                            className="complete"
                            title="Complete maintenance"
                            aria-label={`Complete ${item.id}`}
                            onClick={() => completeMaintenance(item.id)}
                          >
                            <CheckCircle size={15} />
                          </button>
                        )}

                        <button
                          className="edit"
                          title="Edit"
                          aria-label={`Edit ${item.id}`}
                          onClick={() => openEditForm(item)}
                        >
                          <Edit3 size={15} />
                        </button>

                        <button
                          className="delete"
                          title="Delete"
                          aria-label={`Delete ${item.id}`}
                          onClick={() => setDeleteId(item.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10">
                    <div className="maintenance-empty">
                      <Wrench size={34} />
                      <strong>No maintenance records found</strong>
                      <span>Try changing your search or filters.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =====================================
          NEW / EDIT MAINTENANCE MODAL
      ====================================== */}

      {showForm &&
        createPortal(
          <div className="maintenance-modal-overlay" onClick={closeForm}>
            <div className="maintenance-modal" onClick={(event) => event.stopPropagation()}>
              <div className="maintenance-modal-header">
                <div className="mnt-modal-heading-left">
                  <div className="mnt-modal-title-icon">
                    <Wrench size={21} />
                  </div>
                  <div>
                    <h2>{editId ? "Edit Maintenance" : "New Maintenance Request"}</h2>
                    <p>Schedule preventive or breakdown maintenance</p>
                  </div>
                </div>
                <button className="maintenance-close" onClick={closeForm} aria-label="Close">
                  <X size={19} />
                </button>
              </div>

              <form onSubmit={submitForm} noValidate>
                <div className="maintenance-form-section">
                  <h3>Machine Information</h3>

                  <div className="maintenance-form-grid">
                    <div className="maintenance-form-group">
                      <label>
                        Machine <span>*</span>
                      </label>
                      <select
                        name="machine"
                        value={formData.machine}
                        onChange={handleChange}
                        className={formErrors.machine ? "field-error" : ""}
                      >
                        <option value="">Select machine</option>
                        {MACHINES.map((m) => (
                          <option key={m}>{m}</option>
                        ))}
                      </select>
                      {formErrors.machine && <small className="error-text">{formErrors.machine}</small>}
                    </div>

                    <div className="maintenance-form-group">
                      <label>Maintenance Type</label>
                      <select name="type" value={formData.type} onChange={handleChange}>
                        <option>Preventive</option>
                        <option>Breakdown</option>
                        <option>Inspection</option>
                        <option>Calibration</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="maintenance-form-section">
                  <h3>Maintenance Details</h3>

                  <div className="maintenance-form-group">
                    <label>
                      Problem / Work Description <span>*</span>
                    </label>
                    <textarea
                      name="issue"
                      rows="3"
                      placeholder="Describe the maintenance work required..."
                      value={formData.issue}
                      onChange={handleChange}
                      className={formErrors.issue ? "field-error" : ""}
                    />
                    {formErrors.issue && <small className="error-text">{formErrors.issue}</small>}
                  </div>

                  <div className="maintenance-form-grid">
                    <div className="maintenance-form-group">
                      <label>
                        Technician <span>*</span>
                      </label>
                      <select
                        name="technician"
                        value={formData.technician}
                        onChange={handleChange}
                        className={formErrors.technician ? "field-error" : ""}
                      >
                        <option value="">Assign technician</option>
                        {TECHNICIANS.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                      {formErrors.technician && <small className="error-text">{formErrors.technician}</small>}
                    </div>

                    <div className="maintenance-form-group">
                      <label>
                        Scheduled Date <span>*</span>
                      </label>
                      <input
                        type="date"
                        name="scheduledDate"
                        value={formData.scheduledDate}
                        onChange={handleChange}
                        className={formErrors.scheduledDate ? "field-error" : ""}
                      />
                      {formErrors.scheduledDate && (
                        <small className="error-text">{formErrors.scheduledDate}</small>
                      )}
                    </div>

                    <div className="maintenance-form-group">
                      <label>Priority</label>
                      <select name="priority" value={formData.priority} onChange={handleChange}>
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                        <option>Critical</option>
                      </select>
                    </div>

                    <div className="maintenance-form-group">
                      <label>Estimated Cost</label>
                      <input
                        type="number"
                        name="cost"
                        placeholder="₹ Estimated cost"
                        value={formData.cost}
                        onChange={handleChange}
                        min="0"
                      />
                    </div>
                  </div>
                </div>

                <div className="maintenance-modal-footer">
                  <button type="button" className="maintenance-cancel" onClick={closeForm}>
                    Cancel
                  </button>
                  <button type="submit" className="maintenance-save">
                    <Save size={16} />
                    {editId ? "Save Changes" : "Create Maintenance"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* =====================================
          VIEW MODAL
      ====================================== */}

      {viewItem &&
        createPortal(
          <div className="maintenance-modal-overlay" onClick={() => setViewItem(null)}>
            <div className="maintenance-modal maintenance-view-modal" onClick={(event) => event.stopPropagation()}>
              <div className="maintenance-modal-header">
                <div className="mnt-modal-heading-left">
                  <div className="mnt-modal-title-icon">
                    <Wrench size={21} />
                  </div>
                  <div>
                    <h2>{viewItem.id}</h2>
                    <p>{viewItem.machine}</p>
                  </div>
                </div>
                <button className="maintenance-close" onClick={() => setViewItem(null)} aria-label="Close">
                  <X size={19} />
                </button>
              </div>

              <div className="view-grid">
                <div className="view-row">
                  <span>Type</span>
                  <strong>{viewItem.type}</strong>
                </div>
                <div className="view-row">
                  <span>Priority</span>
                  <span className={`priority ${viewItem.priority.toLowerCase()}`}>{viewItem.priority}</span>
                </div>
                <div className="view-row">
                  <span>Status</span>
                  <span className={`maintenance-status ${viewItem.status.toLowerCase().replaceAll(" ", "-")}`}>
                    {viewItem.status}
                  </span>
                </div>
                <div className="view-row">
                  <span>Technician</span>
                  <strong>{viewItem.technician}</strong>
                </div>
                <div className="view-row">
                  <span>Scheduled Date</span>
                  <strong>{formatDate(viewItem.scheduledDate)}</strong>
                </div>
                <div className="view-row">
                  <span>Cost</span>
                  <strong className="mono-value">₹{Number(viewItem.cost).toLocaleString("en-IN")}</strong>
                </div>
                <div className="view-row view-row-full">
                  <span>Problem / Work Description</span>
                  <p>{viewItem.issue}</p>
                </div>
              </div>

              <div className="maintenance-modal-footer">
                <button className="maintenance-cancel" onClick={() => setViewItem(null)}>
                  Close
                </button>
                <button
                  className="maintenance-save"
                  onClick={() => {
                    openEditForm(viewItem);
                    setViewItem(null);
                  }}
                >
                  <Edit3 size={16} />
                  Edit Record
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* =====================================
          DELETE CONFIRM MODAL
      ====================================== */}

      {deleteId &&
        createPortal(
          <div className="maintenance-modal-overlay" onClick={() => setDeleteId(null)}>
            <div className="maintenance-modal maintenance-confirm-modal" onClick={(event) => event.stopPropagation()}>
              <div className="confirm-icon">
                <AlertTriangle size={22} />
              </div>
              <h3>Delete this maintenance record?</h3>
              <p>
                {itemToDelete?.id} — {itemToDelete?.machine} will be permanently removed. This can&rsquo;t be
                undone.
              </p>
              <div className="maintenance-modal-footer center">
                <button className="maintenance-cancel" onClick={() => setDeleteId(null)}>
                  Cancel
                </button>
                <button className="maintenance-danger" onClick={confirmDelete}>
                  <Trash2 size={16} />
                  Delete Record
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export default Maintenance;
