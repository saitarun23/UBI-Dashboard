import { useState } from "react";
import "./RecordForm.css";
import "./Modal.css";

export default function RecordForm({ fields, initial, submitLabel = "Save", onSubmit, onCancel }) {
  const [values, setValues] = useState(() => {
    const start = {};
    fields.forEach((f) => {
      start[f.name] = initial[f.name] ?? "";
    });
    return start;
  });
  const [errors, setErrors] = useState({});

  const change = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: "" }));
  };

  const validate = () => {
    const found = {};
    fields.forEach((f) => {
      const v = values[f.name];
      if (f.required && String(v).trim() === "") {
        found[f.name] = "Please fill this in";
      } else if (f.type === "number" && v !== "" && (Number.isNaN(Number(v)) || Number(v) < 0)) {
        found[f.name] = "Enter a number, 0 or more";
      }
    });
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const clean = {};
    fields.forEach((f) => {
      clean[f.name] =
        f.type === "number" ? Number(values[f.name] || 0) : String(values[f.name]).trim();
    });
    onSubmit(clean);
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="rf-grid">
        {fields.map((f) => (
          <label
            key={f.name}
            className={`rf-field ${f.wide ? "wide" : ""} ${errors[f.name] ? "has-error" : ""}`}
          >
            <span className="rf-label">
              {f.label}
              {f.required && <em>*</em>}
            </span>

            {f.type === "select" ? (
              <select
                value={values[f.name]}
                onChange={(e) => change(f.name, e.target.value)}
              >
                {f.required && <option value="">Choose...</option>}
                {f.options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={f.type === "number" ? "number" : "text"}
                min={f.type === "number" ? 0 : undefined}
                value={values[f.name]}
                placeholder={f.placeholder}
                onChange={(e) => change(f.name, e.target.value)}
              />
            )}

            {errors[f.name] ? (
              <small className="rf-error">{errors[f.name]}</small>
            ) : (
              f.hint && <small>{f.hint}</small>
            )}
          </label>
        ))}
      </div>

      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}