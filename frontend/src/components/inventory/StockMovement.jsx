import React, { useState } from "react";

import {
  ArrowDownToLine,
  ArrowUpFromLine,
  RefreshCcw,
  Plus,
  X,
  Save,
  Boxes,
  AlertTriangle,
} from "lucide-react";

import "./StockMovement.css";

const initialMovements = [
  {
    id: 1,
    type: "Received",
    material: "PET Film 12 Micron",
    quantity: "+10 Tons",
    source: "Supplier: Sri Lakshmi Polymers",
    date: "06 Aug 2026 | 10:30 AM",
    icon: <ArrowDownToLine size={18} />,
  },
  {
    id: 2,
    type: "Issued",
    material: "BOPP Film 20 Micron",
    quantity: "-5 Tons",
    source: "Issued to: Printing Unit",
    date: "06 Aug 2026 | 09:15 AM",
    icon: <ArrowUpFromLine size={18} />,
  },
  {
    id: 3,
    type: "Transfer",
    material: "Rotogravure Ink — Cyan",
    quantity: "Chemical Store → Printing Unit",
    source: "Internal Movement",
    date: "05 Aug 2026 | 04:20 PM",
    icon: <RefreshCcw size={18} />,
  },
  {
    id: 4,
    type: "Issued",
    material: "Solventless Adhesive",
    quantity: "-300 Kg",
    source: "Issued to: Lamination Line 2",
    date: "05 Aug 2026 | 11:05 AM",
    icon: <ArrowUpFromLine size={18} />,
  },
  {
    id: 5,
    type: "Received",
    material: "Aluminium Foil 9 Micron",
    quantity: "+6 Tons",
    source: "Supplier: Bharat Aluminium Foils",
    date: "04 Aug 2026 | 02:40 PM",
    icon: <ArrowDownToLine size={18} />,
  },
];

const emptyForm = {
  type: "Received",
  material: "",
  quantity: "",
  unit: "Kg",
  source: "",
  date: "2026-08-14",
  time: "10:00",
};

const iconFor = (type) => {
  if (type === "Received") return <ArrowDownToLine size={18} />;
  if (type === "Issued") return <ArrowUpFromLine size={18} />;
  return <RefreshCcw size={18} />;
};

function StockMovement() {
  const [movements, setMovements] = useState(initialMovements);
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

  const formatDateTime = (isoDate, time) => {
    if (!isoDate) return "";

    const date = new Date(isoDate);

    const dateLabel = date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    if (!time) return dateLabel;

    const [hourStr, minuteStr] = time.split(":");
    const hour = Number(hourStr);
    const suffix = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;

    return `${dateLabel} | ${hour12}:${minuteStr} ${suffix}`;
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.material.trim()) nextErrors.material = "Material is required";
    if (!form.quantity || Number(form.quantity) <= 0)
      nextErrors.quantity = "Enter a valid quantity";
    if (!form.source.trim())
      nextErrors.source =
        form.type === "Transfer" ? "Enter from → to zones" : "Enter source / destination";

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const logMovement = () => {
    if (!validate()) return;

    const qtyValue = `${form.type === "Issued" ? "-" : form.type === "Received" ? "+" : ""}${Number(
      form.quantity,
    ).toLocaleString("en-IN")} ${form.unit}`;

    const newMovement = {
      id: Date.now(),
      type: form.type,
      material: form.material.trim(),
      quantity: form.type === "Transfer" ? form.source.trim() : qtyValue,
      source:
        form.type === "Transfer"
          ? "Internal Movement"
          : form.type === "Received"
            ? `Supplier: ${form.source.trim()}`
            : `Issued to: ${form.source.trim()}`,
      date: formatDateTime(form.date, form.time),
      icon: iconFor(form.type),
    };

    setMovements((prev) => [newMovement, ...prev]);
    closeModal();
  };

  return (
    <div className="stock-movement">
      <div className="movement-header">
        <div>
          <h2>Stock Movement History</h2>
          <p>Material in, out &amp; internal transfer tracking</p>
        </div>

        <button className="log-movement-btn" onClick={openModal}>
          <Plus size={17} />
          Log Movement
        </button>
      </div>

      <div className="timeline">
        {movements.map((item) => (
          <div className="timeline-item" key={item.id}>
            <div className={`movement-icon ${item.type}`}>{item.icon}</div>

            <div className="movement-content">
              <h3>{item.type}</h3>
              <h4>{item.material}</h4>
              <p>{item.quantity}</p>
              <span>{item.source}</span>
              <small>{item.date}</small>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="mv-overlay" onClick={closeModal}>
          <div className="mv-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mv-header">
              <div>
                <div className="mv-title-icon">
                  <RefreshCcw size={20} />
                </div>

                <div>
                  <h2>Log Stock Movement</h2>
                  <p>Record a receipt, issue or internal transfer</p>
                </div>
              </div>

              <button className="mv-close" onClick={closeModal}>
                <X size={19} />
              </button>
            </div>

            <div className="mv-body">
              <div className="mv-type-tabs">
                {["Received", "Issued", "Transfer"].map((type) => (
                  <button
                    key={type}
                    className={form.type === type ? "active" : ""}
                    onClick={() => setForm((prev) => ({ ...prev, type }))}
                  >
                    {iconFor(type)}
                    {type}
                  </button>
                ))}
              </div>

              <div className="mv-grid">
                <div className="mv-field full">
                  <label>Material *</label>

                  <div className="mv-icon-input">
                    <Boxes size={16} />

                    <input
                      type="text"
                      name="material"
                      value={form.material}
                      onChange={handleChange}
                      placeholder="e.g. BOPP Film 20 Micron"
                    />
                  </div>

                  {errors.material && (
                    <span className="mv-error">{errors.material}</span>
                  )}
                </div>

                {form.type !== "Transfer" && (
                  <div className="mv-field">
                    <label>Quantity *</label>

                    <div className="mv-input-with-unit">
                      <input
                        type="number"
                        name="quantity"
                        min="0"
                        value={form.quantity}
                        onChange={handleChange}
                        placeholder="0"
                      />

                      <select name="unit" value={form.unit} onChange={handleChange}>
                        <option>Kg</option>
                        <option>Tons</option>
                        <option>Ltr</option>
                        <option>Mtr</option>
                        <option>Pieces</option>
                      </select>
                    </div>

                    {errors.quantity && (
                      <span className="mv-error">{errors.quantity}</span>
                    )}
                  </div>
                )}

                <div className="mv-field">
                  <label>
                    {form.type === "Received" && "Supplier *"}
                    {form.type === "Issued" && "Issued To *"}
                    {form.type === "Transfer" && "From → To Zone *"}
                  </label>

                  <div className="mv-icon-input">
                    <input
                      type="text"
                      name="source"
                      value={form.source}
                      onChange={handleChange}
                      placeholder={
                        form.type === "Received"
                          ? "e.g. Cosmo Films"
                          : form.type === "Issued"
                            ? "e.g. Printing Unit"
                            : "e.g. Chemical Store → Printing Unit"
                      }
                    />
                  </div>

                  {errors.source && (
                    <span className="mv-error">{errors.source}</span>
                  )}
                </div>

                <div className="mv-field">
                  <label>Date</label>

                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                  />
                </div>

                <div className="mv-field">
                  <label>Time</label>

                  <input
                    type="time"
                    name="time"
                    value={form.time}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="mv-note">
                <AlertTriangle size={14} />
                <span>
                  New movements appear at the top of the timeline immediately
                  after logging.
                </span>
              </div>
            </div>

            <div className="mv-footer">
              <button className="mv-cancel-btn" onClick={closeModal}>
                Cancel
              </button>

              <button className="mv-submit-btn" onClick={logMovement}>
                <Save size={16} />
                Log Movement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StockMovement;