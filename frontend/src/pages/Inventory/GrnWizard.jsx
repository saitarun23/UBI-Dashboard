import { useState } from "react";
import { Truck, Package, ShieldCheck, MapPin, ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import Modal from "../../components/common/Modal";
import "../../components/common/RecordForm.css";
import "../../components/common/Modal.css";
import {
  suppliers,
  qcOptions,
  binOptions,
  binLabel,
  lotSpaceOf,
} from "../../data/inventoryData";

const steps = [
  { id: 1, title: "Delivery", icon: Truck, color: "blue" },
  { id: 2, title: "Material", icon: Package, color: "teal" },
  { id: 3, title: "Quality check", icon: ShieldCheck, color: "orange" },
  { id: 4, title: "Put away", icon: MapPin, color: "green" },
];

const qcText = {
  Accepted: "Goes into stock and can be used straight away.",
  "On hold": "Goes into stock as Quarantine. It cannot be issued until QC releases it.",
  Rejected: "Nothing is added to stock. The delivery goes back to the supplier.",
};

const num = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

function Field({ label, required, hint, error, wide, children }) {
  return (
    <label className={`rf-field ${wide ? "wide" : ""} ${error ? "has-error" : ""}`}>
      <span className="rf-label">
        {label}
        {required && <em>*</em>}
      </span>
      {children}
      {error ? <small className="rf-error">{error}</small> : hint && <small>{hint}</small>}
    </label>
  );
}

function Body({ items, usage, presetBin, presetItem, presetSupplier, presetPo, presetQty, onSubmit, onClose }) {
  const [step, setStep] = useState(1);
  const [v, setV] = useState({
    supplier: presetSupplier || "",
    po: presetPo || "",
    invoice: "",
    itemId: presetItem || "",
    supplierBatch: "",
    received: presetQty ? String(presetQty) : "",
    rejected: "0",
    qc: "Accepted",
    binId: "",
    by: "",
  });
  const [errors, setErrors] = useState({});

  const set = (name, value) => {
    setV((p) => ({ ...p, [name]: value }));
    setErrors((e) => ({ ...e, [name]: "" }));
  };

  const item = items.find((i) => i.id === v.itemId) || null;
  const received = Number(v.received) || 0;
  const rejected = Number(v.rejected) || 0;
  const accepted =
    v.qc === "Rejected" ? 0 : Math.max(0, Math.round((received - rejected) * 1000) / 1000);
  const need = item ? lotSpaceOf(item, accepted) : 0;
  const options = item && accepted > 0 ? binOptions(item, usage, need) : [];

  const check = (n) => {
    const e = {};
    if (n === 1) {
      if (!v.supplier) e.supplier = "Choose the supplier";
      if (!v.po.trim()) e.po = "Enter the PO number";
    }
    if (n === 2) {
      if (!item) e.itemId = "Choose the material";
      if (!(received > 0)) e.received = "Enter the quantity received";
      if (rejected < 0 || rejected > received) e.rejected = "Rejected cannot be more than received";
      if (!v.supplierBatch.trim()) e.supplierBatch = "Enter the supplier batch number";
    }
    if (n === 3 && v.qc !== "Rejected" && accepted <= 0) {
      e.qc = "Nothing is left to accept. Choose Rejected instead.";
    }
    if (n === 4) {
      if (!v.by.trim()) e.by = "Enter who received it";
      if (accepted > 0 && !options.some((o) => o.bin.id === v.binId)) {
        e.binId = options.length ? "Choose a bin" : "No bin has enough free space";
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const goNext = () => {
    if (!check(step)) return;
    if (step === 3) {
      const first = options.find((o) => o.bin.id === presetBin) || options[0];
      setV((p) => ({ ...p, binId: first ? first.bin.id : "" }));
    }
    setStep(step + 1);
  };

  const confirm = () => {
    if (!check(4)) return;
    onSubmit({
      ...v,
      received,
      rejected,
      binId: accepted > 0 ? v.binId : "",
    });
  };

  return (
    <Modal
      open
      title="Receive material (GRN)"
      subtitle={`Step ${step} of 4: ${steps[step - 1].title}`}
      onClose={onClose}
    >
      <ol className="wz-steps">
        {steps.map((s) => {
          const Icon = s.icon;
          const state = s.id < step ? "done" : s.id === step ? "now" : "next";
          return (
            <li key={s.id} className={`wz-step ${state}`}>
              <span className={`wz-ico ${state === "next" ? "" : `grad-${s.color}`}`}>
                {state === "done" ? <CheckCircle2 size={16} /> : <Icon size={16} />}
              </span>
              <span>{s.title}</span>
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <div className="rf-grid">
          <Field label="Supplier" required error={errors.supplier} wide>
            <select value={v.supplier} onChange={(e) => set("supplier", e.target.value)}>
              <option value="">Choose...</option>
                {Array.from(new Set([...suppliers, v.supplier].filter(Boolean))).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Purchase order number" required error={errors.po} hint="Check it against the supplier's delivery note">
            <input type="text" value={v.po} placeholder="e.g. PO-2026-0318" onChange={(e) => set("po", e.target.value)} />
          </Field>
          <Field label="Invoice number" hint="Optional">
            <input type="text" value={v.invoice} placeholder="e.g. INV-8841" onChange={(e) => set("invoice", e.target.value)} />
          </Field>
        </div>
      )}

      {step === 2 && (
        <div className="rf-grid">
          <Field label="Material" required error={errors.itemId} wide>
            <select value={v.itemId} onChange={(e) => set("itemId", e.target.value)}>
              <option value="">Choose...</option>
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} ({i.uom})
                </option>
              ))}
            </select>
          </Field>
          <Field
            label={`Quantity received${item ? ` (${item.uom})` : ""}`}
            required
            error={errors.received}
            hint="Count, measure or weigh it"
          >
            <input type="number" min="0" inputMode="decimal" value={v.received} onChange={(e) => set("received", e.target.value)} />
          </Field>
          <Field label="Quantity rejected" error={errors.rejected} hint="Damaged or wrong items in the delivery">
            <input type="number" min="0" inputMode="decimal" value={v.rejected} onChange={(e) => set("rejected", e.target.value)} />
          </Field>
          <Field label="Supplier batch number" required error={errors.supplierBatch} wide hint="Printed on the reel or pack. Used later for tracing.">
            <input type="text" value={v.supplierBatch} placeholder="e.g. AF-1110" onChange={(e) => set("supplierBatch", e.target.value)} />
          </Field>
        </div>
      )}

      {step === 3 && (
        <div className="wz-qc">
          <p className="wz-sum">
            Received <b>{num(received)}</b>, rejected <b>{num(rejected)}</b>, left to accept{" "}
            <b>{num(Math.max(0, received - rejected))}</b> {item ? item.uom : ""}.
          </p>
          <div className="wz-opts">
            {qcOptions.map((q) => (
              <button
                key={q}
                type="button"
                className={`wz-opt qc-${q.replace(" ", "").toLowerCase()} ${v.qc === q ? "on" : ""}`}
                onClick={() => set("qc", q)}
              >
                <strong>{q}</strong>
                <small>{qcText[q]}</small>
              </button>
            ))}
          </div>
          {errors.qc && <p className="wz-error">{errors.qc}</p>}
        </div>
      )}

      {step === 4 && (
        <div className="rf-grid">
          {accepted > 0 ? (
            <Field
              label="Put into bin"
              required
              error={errors.binId}
              wide
              hint={`${item ? item.name : ""} needs ${need.toFixed(1)} positions. Only bins with enough space are shown.`}
            >
              <select value={v.binId} onChange={(e) => set("binId", e.target.value)}>
                {options.length === 0 && <option value="">No bin has enough space</option>}
                {options.map((o) => (
                  <option key={o.bin.id} value={o.bin.id}>
                    {binLabel(o.bin, o.free)}
                  </option>
                ))}
              </select>
            </Field>
          ) : (
            <p className="wz-note wide">This delivery is rejected, so nothing is put away.</p>
          )}
          <Field label="Received by (store)" required error={errors.by} wide>
            <input type="text" value={v.by} placeholder="e.g. Raju" onChange={(e) => set("by", e.target.value)} />
          </Field>

          <div className="wz-review wide">
            <h4>Please check</h4>
            <dl>
              <div><dt>Supplier</dt><dd>{v.supplier}</dd></div>
              <div><dt>PO</dt><dd>{v.po}</dd></div>
              <div><dt>Material</dt><dd>{item ? item.name : "-"}</dd></div>
              <div><dt>Batch</dt><dd>{v.supplierBatch}</dd></div>
              <div><dt>Goes into stock</dt><dd>{num(accepted)} {item ? item.uom : ""}</dd></div>
              <div><dt>Quality result</dt><dd>{v.qc}</dd></div>
            </dl>
          </div>
        </div>
      )}

      <div className="modal-actions">
        {step > 1 ? (
          <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>
            <ArrowLeft size={16} />
            Back
          </button>
        ) : (
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
        )}
        {step < 4 ? (
          <button type="button" className="btn btn-primary" onClick={goNext}>
            Next
            <ArrowRight size={16} />
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={confirm}>
            <CheckCircle2 size={16} />
            {accepted > 0 ? "Confirm receipt" : "Record rejection"}
          </button>
        )}
      </div>
    </Modal>
  );
}

export default function GrnWizard({
  open,
  items,
  usage,
  presetBin,
  presetItem,
  presetSupplier,
  presetPo,
  presetQty,
  onSubmit,
  onClose,
}) {
  if (!open) return null;
  return (
    <Body
      items={items}
      usage={usage}
      presetBin={presetBin}
      presetItem={presetItem}
      presetSupplier={presetSupplier}
      presetPo={presetPo}
      presetQty={presetQty}
      onSubmit={onSubmit}
      onClose={onClose}
    />
  );
}