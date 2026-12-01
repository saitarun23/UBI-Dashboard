import React, { useState } from "react";

import {
  X,
  Save,
  Boxes,
  Tag,
  Building2,
  Hash,
  MapPin,
  Calendar,
  AlertTriangle,
} from "lucide-react";

import "./AddMaterialForm.css";

const emptyForm = {
  material: "",
  category: "Film",
  supplier: "",
  batch: "",
  quantity: "",
  unit: "Kg",
  location: "",
  minimum: "",
  date: "2026-08-14",
};

function AddMaterialForm({ open, setOpen, onAdd }) {
  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const close = () => {
    setFormData(emptyForm);
    setErrors({});
    setOpen(false);
  };

  const formatDate = (isoDate) => {
    if (!isoDate) return "";

    const date = new Date(isoDate);

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.material.trim())
      nextErrors.material = "Material name is required";
    if (!formData.supplier.trim())
      nextErrors.supplier = "Supplier is required";
    if (!formData.batch.trim()) nextErrors.batch = "Batch number is required";
    if (!formData.quantity || Number(formData.quantity) <= 0)
      nextErrors.quantity = "Enter a valid quantity";
    if (!formData.location.trim())
      nextErrors.location = "Warehouse location is required";
    if (!formData.minimum || Number(formData.minimum) <= 0)
      nextErrors.minimum = "Enter a minimum stock level";

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const saveMaterial = () => {
    if (!validate()) return;

    const quantity = Number(formData.quantity);
    const minimum = Number(formData.minimum);

    let status = "Available";
    if (quantity < minimum * 0.5) status = "Critical";
    else if (quantity < minimum) status = "Low Stock";

    onAdd({
      name: formData.material.trim(),
      category: formData.category,
      supplier: formData.supplier.trim(),
      batch: formData.batch.trim().toUpperCase(),
      quantity,
      unit: formData.unit,
      location: formData.location.trim(),
      date: formatDate(formData.date),
      minimum,
      status,
    });

    close();
  };

  return (
    <div className="mf-overlay" onClick={close}>
      <div className="mf-modal" onClick={(e) => e.stopPropagation()}>
        <div className="mf-header">
          <div>
            <div className="mf-title-icon">
              <Boxes size={21} />
            </div>

            <div>
              <h2>Add New Material</h2>
              <p>Register a raw material batch into the warehouse</p>
            </div>
          </div>

          <button className="mf-close" onClick={close}>
            <X size={19} />
          </button>
        </div>

        <div className="mf-body">
          <div className="mf-grid">
            <div className="mf-field full">
              <label>Material Name *</label>

              <div className="mf-icon-input">
                <Boxes size={16} />

                <input
                  type="text"
                  name="material"
                  value={formData.material}
                  onChange={handleChange}
                  placeholder="e.g. CPP Film 25 Micron"
                />
              </div>

              {errors.material && (
                <span className="mf-error">{errors.material}</span>
              )}
            </div>

            <div className="mf-field">
              <label>Category</label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                <option>Film</option>
                <option>Ink</option>
                <option>Adhesive</option>
                <option>Foil</option>
                <option>Substrate</option>
                <option>Consumable</option>
              </select>
            </div>

            <div className="mf-field">
              <label>Supplier *</label>

              <div className="mf-icon-input">
                <Building2 size={16} />

                <input
                  type="text"
                  name="supplier"
                  value={formData.supplier}
                  onChange={handleChange}
                  placeholder="e.g. Cosmo Films"
                />
              </div>

              {errors.supplier && (
                <span className="mf-error">{errors.supplier}</span>
              )}
            </div>

            <div className="mf-field">
              <label>Batch Number *</label>

              <div className="mf-icon-input">
                <Hash size={16} />

                <input
                  type="text"
                  name="batch"
                  value={formData.batch}
                  onChange={handleChange}
                  placeholder="e.g. CPP-2026-014"
                />
              </div>

              {errors.batch && (
                <span className="mf-error">{errors.batch}</span>
              )}
            </div>

            <div className="mf-field">
              <label>Received Date</label>

              <div className="mf-icon-input">
                <Calendar size={16} />

                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="mf-field">
              <label>Quantity *</label>

              <div className="mf-input-with-unit">
                <input
                  type="number"
                  name="quantity"
                  min="0"
                  value={formData.quantity}
                  onChange={handleChange}
                  placeholder="0"
                />

                <select name="unit" value={formData.unit} onChange={handleChange}>
                  <option>Kg</option>
                  <option>Tons</option>
                  <option>Ltr</option>
                  <option>Mtr</option>
                  <option>Rolls</option>
                </select>
              </div>

              {errors.quantity && (
                <span className="mf-error">{errors.quantity}</span>
              )}
            </div>

            <div className="mf-field">
              <label>Minimum Stock Level *</label>

              <div className="mf-input-with-unit">
                <input
                  type="number"
                  name="minimum"
                  min="0"
                  value={formData.minimum}
                  onChange={handleChange}
                  placeholder="0"
                />

                <span className="mf-static-unit">{formData.unit}</span>
              </div>

              {errors.minimum && (
                <span className="mf-error">{errors.minimum}</span>
              )}
            </div>

            <div className="mf-field">
              <label>Warehouse Location *</label>

              <div className="mf-icon-input">
                <MapPin size={16} />

                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. Warehouse A-03"
                />
              </div>

              {errors.location && (
                <span className="mf-error">{errors.location}</span>
              )}
            </div>
          </div>

          <div className="mf-note">
            <AlertTriangle size={14} />
            <span>
              Stock status (Available / Low Stock / Critical) is calculated
              automatically from quantity vs. minimum stock level.
            </span>
          </div>
        </div>

        <div className="mf-footer">
          <button className="mf-cancel-btn" onClick={close}>
            Cancel
          </button>

          <button className="mf-submit-btn" onClick={saveMaterial}>
            <Save size={16} />
            Save Material
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddMaterialForm;