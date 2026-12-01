import React, { useMemo, useState } from "react";

import {
  Plus,
  ClipboardList,
  Factory,
  User,
  Package,
  Search,
  X,
  Save,
  AlertTriangle,
} from "lucide-react";

import "./JobCards.css";

const initialJobs = [
  {
    id: "JC-2026-001",
    customer: "ABC Foods",
    product: "Coffee Pouch",
    quantity: "50,000 pcs",
    machine: "Rotogravure RG-01",
    operator: "Ramesh",
    status: "Running",
    progress: 75,
  },
  {
    id: "JC-2026-002",
    customer: "XYZ Traders",
    product: "Rice Packaging",
    quantity: "80,000 pcs",
    machine: "Lamination LM-02",
    operator: "Naresh",
    status: "Waiting",
    progress: 20,
  },
  {
    id: "JC-2026-003",
    customer: "Fresh Foods",
    product: "Snack Wrapper",
    quantity: "35,000 pcs",
    machine: "Slitting SL-03",
    operator: "Suresh",
    status: "Completed",
    progress: 100,
  },
];

const machines = [
  "Rotogravure RG-01",
  "Lamination LM-02",
  "Slitting SL-03",
  "Pouch Making PM-04",
];

const emptyForm = {
  customer: "",
  product: "",
  quantity: "",
  unit: "pcs",
  machine: machines[0],
  operator: "",
};

function JobCards() {
  const [jobs, setJobs] = useState(initialJobs);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const text = search.toLowerCase();

      const matchesSearch =
        job.id.toLowerCase().includes(text) ||
        job.product.toLowerCase().includes(text) ||
        job.customer.toLowerCase().includes(text);

      const matchesStatus = status === "All" || job.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [jobs, search, status]);

  const openModal = () => {
    setForm(emptyForm);
    setErrors({});
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.customer.trim()) nextErrors.customer = "Customer is required";
    if (!form.product.trim()) nextErrors.product = "Product name is required";
    if (!form.quantity || Number(form.quantity) <= 0)
      nextErrors.quantity = "Enter a valid quantity";
    if (!form.operator.trim()) nextErrors.operator = "Operator is required";

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const createJob = () => {
    if (!validate()) return;

    const nextNumber = jobs.length + 4;

    const newJob = {
      id: `JC-2026-${String(nextNumber).padStart(3, "0")}`,
      customer: form.customer.trim(),
      product: form.product.trim(),
      quantity: `${Number(form.quantity).toLocaleString("en-IN")} ${form.unit}`,
      machine: form.machine,
      operator: form.operator.trim(),
      status: "Waiting",
      progress: 0,
    };

    setJobs((prev) => [newJob, ...prev]);
    closeModal();
  };

  return (
    <div className="jcp-page">
      <div className="jcp-header">
        <div>
          <h1>Production Job Cards</h1>
          <p>Manage production jobs and machine allocation</p>
        </div>

        <button className="jcp-create-btn" onClick={openModal}>
          <Plus size={18} />
          Create Job Card
        </button>
      </div>

      <div className="jcp-tools">
        <div className="jcp-search">
          <Search size={18} />
          <input
            placeholder="Search job, product or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="All">All Status</option>
          <option value="Waiting">Waiting</option>
          <option value="Running">Running</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div className="jcp-list">
        {filteredJobs.map((job) => (
          <div className="jcp-card" key={job.id}>
            <div className="jcp-top">
              <div>
                <span className="jcp-id">{job.id}</span>
                <h2>{job.product}</h2>
              </div>

              <div className={`jcp-status ${job.status.toLowerCase()}`}>
                {job.status}
              </div>
            </div>

            <div className="jcp-details">
              <p>
                <Package size={15} />
                Quantity: <b>{job.quantity}</b>
              </p>

              <p>
                <Factory size={15} />
                Machine: <b>{job.machine}</b>
              </p>

              <p>
                <User size={15} />
                Operator: <b>{job.operator}</b>
              </p>

              <p>
                <ClipboardList size={15} />
                Customer: <b>{job.customer}</b>
              </p>
            </div>

            <div className="jcp-progress-area">
              <div className="jcp-progress-title">
                <span>Production Progress</span>
                <strong>{job.progress}%</strong>
              </div>

              <div className="jcp-progress-bar">
                <div
                  className={job.status.toLowerCase()}
                  style={{ width: `${job.progress}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}

        {filteredJobs.length === 0 && (
          <div className="jcp-empty">
            <ClipboardList size={40} />
            <h3>No job cards found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="jcp-overlay" onClick={closeModal}>
          <div className="jcp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="jcp-modal-header">
              <div>
                <div className="jcp-modal-icon">
                  <ClipboardList size={21} />
                </div>

                <div>
                  <h2>Create Job Card</h2>
                  <p>Raise a new production order</p>
                </div>
              </div>

              <button className="jcp-modal-close" onClick={closeModal}>
                <X size={19} />
              </button>
            </div>

            <div className="jcp-modal-body">
              <div className="jcp-form-grid">
                <div className="jcp-field full">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    name="product"
                    value={form.product}
                    onChange={handleChange}
                    placeholder="e.g. Spout Pouch (250ml)"
                  />
                  {errors.product && (
                    <span className="jcp-error">{errors.product}</span>
                  )}
                </div>

                <div className="jcp-field">
                  <label>Customer *</label>
                  <input
                    type="text"
                    name="customer"
                    value={form.customer}
                    onChange={handleChange}
                    placeholder="e.g. Fresh Foods"
                  />
                  {errors.customer && (
                    <span className="jcp-error">{errors.customer}</span>
                  )}
                </div>

                <div className="jcp-field">
                  <label>Quantity *</label>
                  <div className="jcp-input-with-unit">
                    <input
                      type="number"
                      name="quantity"
                      min="0"
                      value={form.quantity}
                      onChange={handleChange}
                      placeholder="0"
                    />
                    <select name="unit" value={form.unit} onChange={handleChange}>
                      <option>pcs</option>
                      <option>Tons</option>
                      <option>Kg</option>
                      <option>Rolls</option>
                    </select>
                  </div>
                  {errors.quantity && (
                    <span className="jcp-error">{errors.quantity}</span>
                  )}
                </div>

                <div className="jcp-field">
                  <label>Assign Machine</label>
                  <select name="machine" value={form.machine} onChange={handleChange}>
                    {machines.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div className="jcp-field">
                  <label>Operator *</label>
                  <input
                    type="text"
                    name="operator"
                    value={form.operator}
                    onChange={handleChange}
                    placeholder="e.g. Kiran"
                  />
                  {errors.operator && (
                    <span className="jcp-error">{errors.operator}</span>
                  )}
                </div>
              </div>

              <div className="jcp-note">
                <AlertTriangle size={14} />
                <span>
                  New job cards start in <strong>Waiting</strong> status at
                  0% progress.
                </span>
              </div>
            </div>

            <div className="jcp-modal-footer">
              <button className="jcp-cancel-btn" onClick={closeModal}>
                Cancel
              </button>

              <button className="jcp-submit-btn" onClick={createJob}>
                <Save size={16} />
                Create Job Card
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobCards;