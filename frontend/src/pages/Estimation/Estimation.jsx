import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Calculator,
  Package,
  Layers,
  Factory,
  Wrench,
  Zap,
  Tag,
  Plus,
  Pencil,
  Trash2,
  Building2,
  ClipboardList,
  Ruler,
  Palette,
  Percent,
  FileText,
  Info,
  ArrowLeft,
  ArrowRight,
  Scale,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Panel from "../../components/common/Panel";
import StatCard from "../../components/common/StatCard";
import StepFlow from "../../components/common/StepFlow";
import DataTable from "../../components/common/DataTable";
import RowActions from "../../components/common/RowActions";
import StatusBadge from "../../components/common/StatusBadge";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useCrud from "../../hooks/useCrud";
import { createQuotation, getCustomerNames } from "../../utils/quotes";
import {
  estimates as seedEstimates,
  blankEstimate,
  calcEstimate,
  lineTotal,
} from "../../data/estimationData";
import { formatINR, formatCompactINR } from "../../data/dashboardData";
import "./Estimation.css";

const money = (v) => formatINR(Math.round(Number(v) || 0));
const num = (v) => Number(v || 0).toLocaleString("en-IN");
const compactQty = (n) => (n >= 1000 ? `${Math.round(n / 1000)}K` : String(n));

const statusColor = { Draft: "yellow", Costed: "blue", Quoted: "violet" };

const stepDefs = [
  { id: "product", title: "Product details", text: "What are we making?", icon: Package, color: "blue" },
  { id: "materials", title: "Materials", text: "Film, ink and adhesive needed", icon: Layers, color: "teal" },
  { id: "processes", title: "Process costs", text: "Cost of each machine step", icon: Factory, color: "orange" },
  { id: "tooling", title: "Tooling", text: "Cylinders and plates", icon: Wrench, color: "cyan" },
  { id: "others", title: "Other costs", text: "Labour, power, packing, overhead", icon: Zap, color: "yellow" },
  { id: "price", title: "Quote price", text: "Add profit, get the price", icon: Tag, color: "green" },
];

// Cost lines that only have a name and an amount share the same setup
const costKind = (noun, title, subtitle, help, example) => ({
  noun,
  title,
  subtitle,
  help,
  fields: [
    { name: "name", label: `${noun} name`, type: "text", required: true, wide: true, placeholder: example },
    { name: "cost", label: "Cost for this job (₹)", type: "number", required: true },
  ],
  blank: () => ({ name: "", cost: 0 }),
  columns: [
    { key: "name", label: noun },
    { key: "total", label: "Cost", render: money },
  ],
});

// Only these 4 steps show a cost table
const lineKinds = {
  materials: {
    noun: "Material",
    title: "Materials",
    subtitle: "Everything the job needs, in kg",
    help: "Cost of a line = (net kg + waste allowance kg) x rate. The allowance is extra material we add because some is lost as waste during printing and lamination.",
    fields: [
      { name: "name", label: "Material name", type: "text", required: true, wide: true, placeholder: "e.g. PET film 12 micron" },
      { name: "netKg", label: "Net needed (kg)", type: "number", hint: "What the finished product really uses" },
      { name: "allowanceKg", label: "Waste allowance (kg)", type: "number", hint: "Extra for setup and process waste" },
      { name: "rate", label: "Rate (₹ per kg)", type: "number", required: true },
    ],
    blank: () => ({ name: "", netKg: 0, allowanceKg: 0, rate: 0 }),
    columns: [
      { key: "name", label: "Material" },
      { key: "netKg", label: "Net (kg)", render: num },
      { key: "allowanceKg", label: "Waste allowance (kg)", render: num },
      { key: "rate", label: "Rate (₹/kg)", render: num },
      { key: "total", label: "Cost", render: money },
    ],
  },
  processes: costKind(
    "Process",
    "Process costs",
    "What each machine step costs for this job",
    "Printing, lamination, slitting, pouching and so on. Enter the cost for the whole job, not per piece.",
    "e.g. Printing"
  ),
  tooling: costKind(
    "Tooling item",
    "Tooling",
    "Cylinders and plates for this artwork",
    "One-time cost of cylinders, engraving, plating and plates. For repeat orders the same tooling can be reused, so you may charge less.",
    "e.g. Cylinder set (8 colours)"
  ),
  others: costKind(
    "Cost item",
    "Other costs",
    "Labour, power, gas, packing, transport, overhead",
    "Everything else that goes into the job cost. Overhead is the share of factory rent, admin and other fixed costs.",
    "e.g. Transport"
  ),
};

const splitDefs = [
  { key: "material", label: "Materials", color: "teal" },
  { key: "process", label: "Processes", color: "orange" },
  { key: "tooling", label: "Tooling", color: "cyan" },
  { key: "other", label: "Other costs", color: "yellow" },
];

/* ------------------------------------------------------------------
   Three small pop-up components.
   Each one checks for "nothing to show" once, at the top, and returns
   null. So the main page never reads from a form that is not open.
------------------------------------------------------------------- */

function EstimateFormModal({ form, customerNames, onSubmit, onClose }) {
  if (!form) return null;

  const fields = [
    {
      name: "customer",
      label: "Customer",
      type: "select",
      required: true,
      options: Array.from(new Set([...customerNames, form.values.customer].filter(Boolean))),
    },
    { name: "enquiry", label: "Enquiry number", type: "text", placeholder: "e.g. ENQ-2026-0041", hint: "Optional" },
    { name: "product", label: "Product", type: "text", required: true, wide: true, placeholder: "e.g. Snack Pouch 180x250" },
    { name: "qty", label: "Quantity (units)", type: "number", required: true },
    { name: "colours", label: "Printing colours", type: "number" },
    { name: "size", label: "Size", type: "text", placeholder: "e.g. 180 x 250 mm" },
    { name: "structure", label: "Material structure", type: "text", placeholder: "e.g. PET 12 + PE 78 micron" },
    { name: "margin", label: "Profit margin (%)", type: "number", hint: "12 means 12% of the quote price is profit" },
  ];

  const editing = form.mode === "edit";

  return (
    <Modal
      open
      title={editing ? "Edit product details" : "New estimate"}
      subtitle={
        editing
          ? `Change the details and press Save changes. (${form.values.id})`
          : "Enter the basics from the enquiry. You add the costs in the next steps."
      }
      onClose={onClose}
    >
      <RecordForm
        key={form.mode + form.values.id}
        fields={fields}
        initial={form.values}
        submitLabel={editing ? "Save changes" : "Create estimate"}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function LineFormModal({ form, onSubmit, onClose }) {
  if (!form) return null;

  const kind = lineKinds[form.kind];
  if (!kind) return null;

  const editing = form.mode === "edit";

  return (
    <Modal
      open
      title={`${editing ? "Edit" : "Add"} ${kind.noun.toLowerCase()}`}
      subtitle="Fields with * are required."
      onClose={onClose}
    >
      <RecordForm
        key={form.kind + form.mode + (form.values.id || "new")}
        fields={kind.fields}
        initial={form.values}
        submitLabel={editing ? "Save changes" : "Add"}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function DeleteModal({ target, estimate, onConfirm, onClose }) {
  if (!target) return null;

  const isEstimate = target.type === "estimate";

  return (
    <ConfirmDialog
      open
      title={isEstimate ? "Delete estimate?" : "Remove this line?"}
      message={
        isEstimate
          ? `You are about to delete ${estimate ? estimate.id : ""} (${estimate ? estimate.product : ""}) with all its costs. This cannot be undone.`
          : `Remove ${target.row ? target.row.name : "this line"} from this estimate?`
      }
      confirmLabel={isEstimate ? "Yes, delete" : "Yes, remove"}
      onConfirm={onConfirm}
      onCancel={onClose}
    />
  );
}

/* ------------------------------------------------------------------
   The page
------------------------------------------------------------------- */

export default function Estimation() {
  const store = useCrud(seedEstimates, (e) => e.id, "erp.estimates");

  const [selectedId, setSelectedId] = useState(store.rows[0]?.id);
  const [stepId, setStepId] = useState("product");
  const [estForm, setEstForm] = useState(null); // { mode, values }
  const [lineForm, setLineForm] = useState(null); // { kind, mode, values }
  const [toDelete, setToDelete] = useState(null); // { type, kind, row }
  const [toast, setToast] = useState(null);
  const clearToast = useCallback(() => setToast(null), []);

  const customerNames = useMemo(() => getCustomerNames(), []);

  const current = store.rows.find((e) => e.id === selectedId) || store.rows[0] || null;
  const t = useMemo(() => (current ? calcEstimate(current) : null), [current]);

  const stepIndex = stepDefs.findIndex((s) => s.id === stepId);

  // Cost-table setup for the open step. It is undefined on the
  // "product" and "price" steps, so it is always checked before use.
  const lineKind = lineKinds[stepId];

  // ---------- Estimates: create, edit, delete ----------
  const openNewEstimate = () =>
    setEstForm({ mode: "create", values: blankEstimate(store.rows) });

  const openEditEstimate = () => {
    if (current) setEstForm({ mode: "edit", values: current });
  };

  const saveEstimate = (data) => {
    if (!estForm) return;
    if (estForm.mode === "create") {
      const row = { ...estForm.values, ...data };
      store.create(row);
      setSelectedId(row.id);
      setStepId("materials"); // guide the user to the next step
      setToast({ kind: "ok", text: "Estimate created. Now add the materials." });
    } else if (current) {
      store.update(current.id, data);
      setToast({ kind: "ok", text: "Product details updated" });
    }
    setEstForm(null);
  };

  // ---------- Cost lines: add, edit, delete ----------
  const openLineCreate = () => {
    if (!lineKind) return;
    setLineForm({ kind: stepId, mode: "create", values: lineKind.blank() });
  };

  const openLineEdit = (row) => {
    if (!lineKind || !current) return;
    const found = (current[stepId] || []).find((l) => l.id === row.id);
    if (found) setLineForm({ kind: stepId, mode: "edit", values: found });
  };

  const saveLine = (data) => {
    if (!lineForm || !current) return;
    const list = current[lineForm.kind] || [];
    const next =
      lineForm.mode === "create"
        ? [...list, { id: `L${Date.now()}`, ...data }]
        : list.map((l) => (l.id === lineForm.values.id ? { ...l, ...data } : l));
    store.update(current.id, { [lineForm.kind]: next });
    setToast({
      kind: "ok",
      text: `${lineKinds[lineForm.kind].noun} ${lineForm.mode === "create" ? "added" : "updated"}`,
    });
    setLineForm(null);
  };

  const confirmDelete = () => {
    if (!toDelete || !current) return;
    if (toDelete.type === "estimate") {
      store.remove(current.id);
      setStepId("product");
      setToast({ kind: "delete", text: "Estimate deleted" });
    } else {
      store.update(current.id, {
        [toDelete.kind]: (current[toDelete.kind] || []).filter((l) => l.id !== toDelete.row.id),
      });
      setToast({ kind: "delete", text: "Line removed" });
    }
    setToDelete(null);
  };

  // ---------- Quotation (shows up in Sales and CRM) ----------
  const makeQuotation = () => {
    const row = createQuotation({
      existingId: current.quotationId,
      customer: current.customer,
      amount: t.price,
    });
    store.update(current.id, { status: "Quoted", quotationId: row.id });
    setToast({ kind: "ok", text: `${row.id} ${row.rev} created. See it in Sales and CRM.` });
  };

  // ---------- Numbers for the top cards ----------
  const rows = store.rows;
  const drafts = rows.filter((e) => e.status === "Draft").length;
  const quoted = rows.filter((e) => e.status === "Quoted").length;
  const avgMargin = rows.length
    ? Math.round((rows.reduce((s, e) => s + Number(e.margin), 0) / rows.length) * 10) / 10
    : 0;

  const stepBadge = (id) => {
    if (!current || !t) return "";
    switch (id) {
      case "product":
        return compactQty(current.qty);
      case "materials":
        return formatCompactINR(t.material);
      case "processes":
        return formatCompactINR(t.process);
      case "tooling":
        return formatCompactINR(t.tooling);
      case "others":
        return formatCompactINR(t.other);
      default:
        return formatCompactINR(t.price);
    }
  };

  const stepList = stepDefs.map((s) => ({ ...s, count: stepBadge(s.id) }));

  // ---------- Step 1: product details ----------
  const renderProduct = () => {
    const details = [
      { icon: Building2, color: "violet", label: "Customer", value: current.customer },
      { icon: ClipboardList, color: "blue", label: "Enquiry", value: current.enquiry || "-" },
      { icon: Package, color: "teal", label: "Quantity", value: `${num(current.qty)} units` },
      { icon: Ruler, color: "orange", label: "Size", value: current.size || "-" },
      { icon: Layers, color: "cyan", label: "Material structure", value: current.structure || "-" },
      { icon: Palette, color: "pink", label: "Printing colours", value: `${current.colours} colours` },
      { icon: Percent, color: "green", label: "Profit margin", value: `${current.margin}%` },
      { icon: FileText, color: "indigo", label: "Quotation", value: current.quotationId || "Not created yet" },
    ];

    return (
      <Panel
        title="Product details"
        subtitle="What are we making, and for whom?"
        help="These are the basics from the customer's enquiry. Quantity is used to work out the price per 1,000 units."
        action={
          <button type="button" className="btn btn-ghost btn-sm" onClick={openEditEstimate}>
            <Pencil size={14} />
            Edit details
          </button>
        }
      >
        <div className="detail-grid">
          {details.map(({ icon: Ico, color, label, value }) => (
            <div className="detail" key={label}>
              <span className={`detail-ico grad-${color}`}>
                <Ico size={16} />
              </span>
              <div>
                <small>{label}</small>
                <strong>{value}</strong>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    );
  };

  // ---------- Steps 2 to 5: cost tables ----------
  const renderLines = () => {
    if (!lineKind) return null; // not a cost-table step
    const list = Array.isArray(current[stepId]) ? current[stepId] : [];

    const lines = list.map((l) => ({
      ...l,
      total: stepId === "materials" ? lineTotal(l) : Number(l.cost),
    }));
    const total = lines.reduce((s, l) => s + l.total, 0);

    const columns = [
      ...lineKind.columns,
      {
        key: "_actions",
        label: "Actions",
        render: (_, row) => (
          <RowActions
            onEdit={() => openLineEdit(row)}
            onDelete={() => setToDelete({ type: "line", kind: stepId, row })}
          />
        ),
      },
    ];

    return (
      <Panel
        title={lineKind.title}
        subtitle={lineKind.subtitle}
        help={lineKind.help}
        action={
          <button type="button" className="btn btn-primary btn-sm" onClick={openLineCreate}>
            <Plus size={14} />
            Add {lineKind.noun.toLowerCase()}
          </button>
        }
      >
        <div className="est-hint">
          <Info size={16} />
          <p>{lineKind.help}</p>
        </div>

        {lines.length === 0 ? (
          <div className="est-empty">
            <p>Nothing added yet.</p>
            <button type="button" className="btn btn-primary" onClick={openLineCreate}>
              <Plus size={16} />
              Add {lineKind.noun.toLowerCase()}
            </button>
          </div>
        ) : (
          <DataTable columns={columns} rows={lines} rowKey="id" />
        )}

        <div className="line-total">
          <span>Total {lineKind.title.toLowerCase()}</span>
          <b>{money(total)}</b>
        </div>
      </Panel>
    );
  };

  // ---------- Step 6: quote price ----------
  const renderPrice = () => (
    <Panel
      title="Quote price"
      subtitle="Choose your profit and see the price for the customer"
      help="Quote price = total cost divided by (1 minus margin). With a 12% margin, 12% of the quote price is profit. Tax is added later on the invoice."
    >
      <div className="price-hero">
        <div className="price-box grad-green">
          <small>Quote price (before tax)</small>
          <strong>{money(t.price)}</strong>
          <span>{num(current.qty)} units</span>
        </div>
        <div className="price-box grad-indigo">
          <small>Total cost</small>
          <strong>{money(t.cost)}</strong>
          <span>All 4 cost groups</span>
        </div>
        <div className="price-box grad-violet">
          <small>Profit</small>
          <strong>{money(t.profit)}</strong>
          <span>{current.margin}% of the price</span>
        </div>
      </div>

      <div className="margin-box">
        <div className="margin-top">
          <span>
            Profit margin: <b>{current.margin}%</b>
          </span>
          {Number(current.margin) < 5 && (
            <span className="badge badge-red">Below the 5% safe margin</span>
          )}
        </div>
        <input
          type="range"
          min="0"
          max="40"
          step="0.5"
          value={current.margin}
          onChange={(e) => store.update(current.id, { margin: Number(e.target.value) })}
          aria-label="Profit margin"
        />
        <small>Slide to change the profit. The price updates straight away.</small>
      </div>

      <h4 className="est-sub">Where the cost goes</h4>
      <div className="split-bar">
        {t.cost > 0 &&
          splitDefs.map((s) => (
            <span
              key={s.key}
              className={`grad-${s.color}`}
              style={{ width: `${(t[s.key] / t.cost) * 100}%` }}
              title={`${s.label}: ${money(t[s.key])}`}
            />
          ))}
      </div>
      <div className="split-cards">
        {splitDefs.map((s) => (
          <div className={`split-card grad-${s.color}`} key={s.key}>
            <small>{s.label}</small>
            <strong>{money(t[s.key])}</strong>
            <span>{t.cost > 0 ? Math.round((t[s.key] / t.cost) * 100) : 0}% of cost</span>
          </div>
        ))}
      </div>

      <h4 className="est-sub">Useful numbers</h4>
      <div className="detail-grid">
        <div className="detail">
          <span className="detail-ico grad-green">
            <Tag size={16} />
          </span>
          <div>
            <small>Price per 1,000 units</small>
            <strong>{money(t.per1000)}</strong>
          </div>
        </div>
        <div className="detail">
          <span className="detail-ico grad-teal">
            <Scale size={16} />
          </span>
          <div>
            <small>Cost per kg of material</small>
            <strong>{money(t.costPerKg)}</strong>
          </div>
        </div>
        <div className="detail">
          <span className="detail-ico grad-orange">
            <ShieldCheck size={16} />
          </span>
          <div>
            <small>Lowest safe price (5% margin)</small>
            <strong>{money(t.minPrice)}</strong>
          </div>
        </div>
      </div>

      <div className="quote-actions">
        <button type="button" className="btn btn-primary" disabled={t.cost <= 0} onClick={makeQuotation}>
          <FileText size={16} />
          {current.quotationId ? "Create new revision" : "Create quotation"}
        </button>
        {current.quotationId && (
          <Link to="/sales" className="btn btn-ghost">
            Open Sales and CRM
          </Link>
        )}
        {t.cost <= 0 && <small>Add some costs first.</small>}
        {current.quotationId && (
          <small>Last quotation: {current.quotationId}. A new revision keeps the old one.</small>
        )}
      </div>
    </Panel>
  );

  // ---------- Page ----------
  return (
    <div className="est">
      <PageHeader
        icon={Calculator}
        title="Estimation and Costing"
        description="Work out what a job costs and what price to quote, one step at a time."
      >
        <button type="button" className="btn btn-primary" onClick={openNewEstimate}>
          <Plus size={16} />
          New estimate
        </button>
      </PageHeader>

      <div className="stats-grid">
        <StatCard icon={Calculator} tone="purple" value={rows.length} label="Total Estimates"
          help="All cost estimates in the system." />
        <StatCard icon={Pencil} tone="amber" value={drafts} label="Drafts To Finish"
          help="Estimates still being worked on. Add all costs, then create the quotation." />
        <StatCard icon={FileText} tone="blue" value={quoted} label="Quoted"
          help="Estimates that already became a quotation in Sales and CRM." />
        <StatCard icon={TrendingUp} tone="green" value={`${avgMargin}%`} label="Average Margin"
          help="Average profit margin across all estimates." />
      </div>

      {!current ? (
        <Panel>
          <div className="est-empty">
            <p>No estimates yet. Create your first one.</p>
            <button type="button" className="btn btn-primary" onClick={openNewEstimate}>
              <Plus size={16} />
              New estimate
            </button>
          </div>
        </Panel>
      ) : (
        <div className="est-layout">
          {/* Left: list of estimates (like an Epicor tracker) */}
          <div className="est-list">
            {rows.map((e) => (
              <button
                key={e.id}
                type="button"
                className={`est-item ${e.id === current.id ? "active" : ""}`}
                onClick={() => {
                  setSelectedId(e.id);
                  setStepId("product");
                }}
              >
                <span className={`est-bar grad-${statusColor[e.status] || "blue"}`} />
                <span className="est-main">
                  <strong>{e.product}</strong>
                  <em>
                    {e.id} - {e.customer}
                  </em>
                </span>
                <span className="est-side">
                  <b>{formatCompactINR(calcEstimate(e).price)}</b>
                  <StatusBadge status={e.status} />
                </span>
              </button>
            ))}
          </div>

          {/* Right: the open estimate */}
          <div className="est-detail">
            <div className={`est-hero grad-${statusColor[current.status] || "blue"}`}>
              <div>
                <h2>{current.product}</h2>
                <p>
                  {current.id} - {current.customer}
                </p>
                <div className="est-chips">
                  <span>{num(current.qty)} units</span>
                  {current.structure && <span>{current.structure}</span>}
                  <span>{current.status}</span>
                </div>
              </div>
              <div className="est-hero-price">
                <small>Quote price</small>
                <strong>{money(t.price)}</strong>
                <div className="est-hero-actions">
                  <button type="button" className="btn btn-sm btn-glass" onClick={openEditEstimate}>
                    <Pencil size={14} />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-glass"
                    onClick={() => setToDelete({ type: "estimate" })}
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </div>

            <StepFlow steps={stepList} activeId={stepId} onSelect={setStepId} compact />

            {stepId === "product" && renderProduct()}
            {lineKind && renderLines()}
            {stepId === "price" && renderPrice()}

            <div className="step-nav">
              {stepIndex > 0 ? (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setStepId(stepDefs[stepIndex - 1].id)}
                >
                  <ArrowLeft size={16} />
                  Back: {stepDefs[stepIndex - 1].title}
                </button>
              ) : (
                <span />
              )}
              {stepIndex < stepDefs.length - 1 && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setStepId(stepDefs[stepIndex + 1].id)}
                >
                  Next: {stepDefs[stepIndex + 1].title}
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Pop-up windows. They show nothing until a form is opened. */}
      <EstimateFormModal
        form={estForm}
        customerNames={customerNames}
        onSubmit={saveEstimate}
        onClose={() => setEstForm(null)}
      />
      <LineFormModal
        form={lineForm}
        onSubmit={saveLine}
        onClose={() => setLineForm(null)}
      />
      <DeleteModal
        target={toDelete}
        estimate={current}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />

      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}