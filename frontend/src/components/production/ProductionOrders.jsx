import React, { useState } from "react";

import {
  ClipboardList,
  Clock,
  Factory,
  CheckCircle,
  ShieldCheck,
  Plus,
  X,
  Save,
  User,
  Package,
  AlertTriangle,
} from "lucide-react";

import "./ProductionOrders.css";

const initialOrders = {
  Pending: [
    {
      id: "PO-101",
      product: "Coffee Packaging Pouch",
      quantity: "50,000 pcs",
      customer: "ABC Foods",
    },
  ],
  Production: [
    {
      id: "PO-102",
      product: "Standup Pouch",
      quantity: "75,000 pcs",
      progress: 70,
      machine: "RG-01",
    },
  ],
  Quality: [
    {
      id: "PO-103",
      product: "Printed Film Roll",
      quantity: "20 Tons",
      status: "Testing",
    },
  ],
  Completed: [
    {
      id: "PO-099",
      product: "Rice Packaging",
      quantity: "1,00,000 pcs",
      status: "Completed",
    },
  ],
};

const columns = [
  { title: "Pending", key: "Pending", icon: <Clock size={17} />, tone: "amber" },
  { title: "In Production", key: "Production", icon: <Factory size={17} />, tone: "indigo" },
  { title: "Quality Check", key: "Quality", icon: <ShieldCheck size={17} />, tone: "violet" },
  { title: "Completed", key: "Completed", icon: <CheckCircle size={17} />, tone: "emerald" },
];

const emptyForm = {
  customer: "",
  product: "",
  quantity: "",
  unit: "pcs",
  machine: "RG-01",
  priority: "Medium",
};

function ProductionOrders() {
  const [orders, setOrders] = useState(initialOrders);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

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

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const createJobCard = () => {
    if (!validate()) return;

    const allIds = Object.values(orders)
      .flat()
      .map((o) => Number(o.id.split("-")[1]))
      .filter((n) => !Number.isNaN(n));

    const nextId = `PO-${Math.max(...allIds, 100) + 1}`;

    const newOrder = {
      id: nextId,
      product: form.product.trim(),
      quantity: `${Number(form.quantity).toLocaleString("en-IN")} ${form.unit}`,
      customer: form.customer.trim(),
      priority: form.priority,
      machine: form.machine,
    };

    setOrders((prev) => ({
      ...prev,
      Pending: [newOrder, ...prev.Pending],
    }));

    closeModal();
  };

  return (
    <section className="po-board-card">
      <div className="po-board-header">
        <div>
          <h2>Production Orders</h2>
          <p>Track manufacturing jobs from request to dispatch</p>
        </div>

        <button className="create-job-btn" onClick={openModal}>
          <Plus size={17} />
          Create Job Card
        </button>
      </div>

      <div className="po-board">
        {columns.map((column) => (
          <div className={`po-column ${column.tone}`} key={column.key}>
            <div className="po-column-title">
              <span className="po-column-icon">{column.icon}</span>
              <h3>{column.title}</h3>
              <span className="po-column-count">{orders[column.key].length}</span>
            </div>

            {orders[column.key].map((order, index) => (
              <div className="po-order-card" key={index}>
                <h4>{order.id}</h4>
                <p>{order.product}</p>
                <span>{order.quantity}</span>

                {order.progress && (
                  <div className="po-order-progress">
                    <div style={{ width: `${order.progress}%` }}></div>
                  </div>
                )}

                {order.machine && <small>Machine: {order.machine}</small>}
                {order.customer && <small>Customer: {order.customer}</small>}
              </div>
            ))}

            {orders[column.key].length === 0 && (
              <div className="po-column-empty">No jobs here</div>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <div className="jc-overlay" onClick={closeModal}>
          <div className="jc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="jc-header">
              <div>
                <div className="jc-title-icon">
                  <ClipboardList size={21} />
                </div>

                <div>
                  <h2>Create Job Card</h2>
                  <p>Raise a new production order</p>
                </div>
              </div>

              <button className="jc-close" onClick={closeModal}>
                <X size={19} />
              </button>
            </div>

            <div className="jc-body">
              <div className="jc-grid">
                <div className="jc-field full">
                  <label>Product Name *</label>

                  <div className="jc-icon-input">
                    <Package size={16} />

                    <input
                      type="text"
                      name="product"
                      value={form.product}
                      onChange={handleChange}
                      placeholder="e.g. Retort Pouch (Curry Pack)"
                    />
                  </div>

                  {errors.product && (
                    <span className="jc-error">{errors.product}</span>
                  )}
                </div>

                <div className="jc-field">
                  <label>Customer *</label>

                  <div className="jc-icon-input">
                    <User size={16} />

                    <input
                      type="text"
                      name="customer"
                      value={form.customer}
                      onChange={handleChange}
                      placeholder="e.g. ABC Foods"
                    />
                  </div>

                  {errors.customer && (
                    <span className="jc-error">{errors.customer}</span>
                  )}
                </div>

                <div className="jc-field">
                  <label>Quantity *</label>

                  <div className="jc-input-with-unit">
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
                    <span className="jc-error">{errors.quantity}</span>
                  )}
                </div>

                <div className="jc-field">
                  <label>Assign Machine</label>

                  <select name="machine" value={form.machine} onChange={handleChange}>
                    <option value="RG-01">Rotogravure RG-01</option>
                    <option value="LM-02">Lamination LM-02</option>
                    <option value="SL-03">Slitting SL-03</option>
                    <option value="PM-04">Pouch Making PM-04</option>
                  </select>
                </div>

                <div className="jc-field">
                  <label>Priority</label>

                  <select name="priority" value={form.priority} onChange={handleChange}>
                    <option>Urgent</option>
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>
              </div>

              <div className="jc-note">
                <AlertTriangle size={14} />
                <span>
                  New job cards are added to the <strong>Pending</strong>{" "}
                  column and move across the board as production progresses.
                </span>
              </div>
            </div>

            <div className="jc-footer">
              <button className="jc-cancel-btn" onClick={closeModal}>
                Cancel
              </button>

              <button className="jc-submit-btn" onClick={createJobCard}>
                <Save size={16} />
                Create Job Card
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ProductionOrders;