import { useCallback, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Boxes,
  Package,
  Layers,
  Palette,
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  Building2,
  Hash,
  Tag,
  Ruler,
  Printer,
  Link2,
  Search,
  Info,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  FileText,
  CalendarDays,
  Calculator,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Panel from "../../components/common/Panel";
import StatCard from "../../components/common/StatCard";
import StepFlow from "../../components/common/StepFlow";
import DataTable from "../../components/common/DataTable";
import RowActions from "../../components/common/RowActions";
import RecordCard from "../../components/common/RecordCard";
import StatusBadge from "../../components/common/StatusBadge";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useCrud from "../../hooks/useCrud";
import { nextId, todayShort } from "../../utils/ids";
import { getCustomerNames } from "../../utils/quotes";
import { createEstimateFromProduct } from "../../utils/estimates";
import { formatINR } from "../../data/dashboardData";
import {
  products as seedProducts,
  blankProduct,
  bomCostPer1000,
  categories,
  pouchTypes,
  printMethods,
  processList,
  artworkStatuses,
  uoms,
} from "../../data/productData";
import "../Estimation/Estimation.css"; // shared layout styles (list, banner, detail cards)
import "./Products.css";

const money = (v) => formatINR(Math.round(Number(v) || 0));
const num = (v) => Number(v || 0).toLocaleString("en-IN");

const statusColor = { Draft: "yellow", Approved: "green" };
const artColor = {
  Draft: "yellow",
  "Sent to customer": "violet",
  Approved: "green",
  Rejected: "rose",
  Superseded: "indigo",
};

const stepDefs = [
  { id: "details", title: "Product details", text: "What is the product?", icon: Package, color: "blue" },
  { id: "bom", title: "Bill of materials", text: "What goes into 1,000 units?", icon: Layers, color: "teal" },
  { id: "artwork", title: "Artwork", text: "Design versions and approval", icon: Palette, color: "pink" },
  { id: "approve", title: "Approve and use", text: "Check, approve, then cost it", icon: ShieldCheck, color: "green" },
];

// Only the "bom" and "artwork" steps have a list with add / edit / delete
const lineKinds = {
  bom: {
    noun: "Material",
    title: "Bill of materials",
    subtitle: "Materials needed for every 1,000 units",
    help: "A BOM (Bill of Materials) lists everything needed to make 1,000 units. Wastage % is the extra we add because some material is lost during printing and lamination. Standard rate is used when you create an estimate.",
    fields: [
      { name: "material", label: "Material name", type: "text", required: true, wide: true, placeholder: "e.g. PET film 12 micron" },
      { name: "code", label: "Material code", type: "text", placeholder: "e.g. RM-PET-012" },
      { name: "process", label: "Used in process", type: "select", options: processList },
      { name: "qty", label: "Quantity per 1,000 units", type: "number", required: true },
      { name: "uom", label: "Unit", type: "select", options: uoms, hint: "kg, nos (pieces) or m (metres)" },
      { name: "wastage", label: "Expected wastage (%)", type: "number" },
      { name: "rate", label: "Standard rate (₹ per unit)", type: "number", hint: "Price per kg, or per piece for nos" },
    ],
    blank: () => ({ material: "", code: "", process: "Printing", qty: 0, uom: "kg", wastage: 0, rate: 0 }),
    columns: [
      { key: "material", label: "Material" },
      { key: "code", label: "Code", className: "mono" },
      { key: "qty", label: "Qty per 1,000", render: num },
      { key: "uom", label: "Unit" },
      { key: "wastage", label: "Wastage %", render: (v) => `${v}%` },
      { key: "process", label: "Process" },
      { key: "rate", label: "Rate (₹)", render: num },
    ],
  },
  artwork: {
    noun: "Artwork version",
    title: "Artwork",
    subtitle: "Every design version we received or sent",
    help: "Each time the design changes we keep a new version. Only one version can be Approved. When you approve a new one, the old approved version becomes Superseded. The factory prints only the approved version.",
    fields: [
      { name: "version", label: "Version", type: "text", required: true, placeholder: "e.g. V3" },
      { name: "date", label: "Date", type: "text", placeholder: "e.g. 12 Oct" },
      { name: "status", label: "Status", type: "select", options: artworkStatuses },
      { name: "colours", label: "Printing colours", type: "number" },
      { name: "file", label: "File name", type: "text", wide: true, placeholder: "e.g. ABC_Snack_V3.pdf" },
      { name: "notes", label: "Notes", type: "text", wide: true, placeholder: "What changed in this version?" },
    ],
    blank: (product) => ({
      version: `V${(product.artwork || []).length + 1}`,
      date: todayShort(),
      status: "Draft",
      colours: product.colours,
      file: "",
      notes: "",
    }),
  },
};

/* ------------------------------------------------------------------
   Pop-up windows. Each one returns nothing until it has something to
   show, so the page never reads from a form that is not open.
------------------------------------------------------------------- */

function ProductFormModal({ form, customerNames, onSubmit, onClose }) {
  if (!form) return null;

  const fields = [
    { name: "name", label: "Product name", type: "text", required: true, wide: true, placeholder: "e.g. ABC Foods Snack Pouch" },
    {
      name: "customer",
      label: "Customer",
      type: "select",
      required: true,
      options: Array.from(new Set([...customerNames, form.values.customer].filter(Boolean))),
    },
    { name: "category", label: "Category", type: "select", options: categories },
    { name: "pouchType", label: "Pouch type", type: "select", options: pouchTypes },
    { name: "printMethod", label: "Printing method", type: "select", options: printMethods },
    { name: "size", label: "Size", type: "text", required: true, placeholder: "e.g. 180 x 250 mm" },
    { name: "colours", label: "Printing colours", type: "number" },
    { name: "structure", label: "Material structure", type: "text", required: true, wide: true, placeholder: "e.g. PET 12 + PE 78 micron" },
    { name: "lamination", label: "Lamination type", type: "text", placeholder: "e.g. Dry lamination" },
    { name: "packing", label: "Packing", type: "text", placeholder: "e.g. Carton of 1,000 pouches" },
  ];

  const editing = form.mode === "edit";

  return (
    <Modal
      open
      title={editing ? "Edit product" : "New product"}
      subtitle={
        editing
          ? `Change the details and press Save changes. (${form.values.id})`
          : `Code ${form.values.id} is made for you. Fields with * are required.`
      }
      onClose={onClose}
    >
      <RecordForm
        key={form.mode + form.values.id}
        fields={fields}
        initial={form.values}
        submitLabel={editing ? "Save changes" : "Create product"}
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

function EstimateModal({ product, onSubmit, onClose }) {
  if (!product) return null;

  const fields = [
    { name: "qty", label: "Quantity to cost (units)", type: "number", required: true, hint: "For example 100000 pouches" },
    { name: "margin", label: "Profit margin (%)", type: "number", hint: "You can change this later in Estimation" },
  ];

  return (
    <Modal
      open
      title="Create estimate"
      subtitle={`${product.name}. Materials are copied from the bill of materials.`}
      onClose={onClose}
    >
      <RecordForm
        fields={fields}
        initial={{ qty: 100000, margin: 12 }}
        submitLabel="Create estimate"
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function DeleteModal({ target, product, onConfirm, onClose }) {
  if (!target) return null;
  const isProduct = target.type === "product";

  return (
    <ConfirmDialog
      open
      title={isProduct ? "Delete product?" : "Remove this item?"}
      message={
        isProduct
          ? `You are about to delete ${product ? product.id : ""} (${product ? product.name : ""}) with its BOM and artwork. This cannot be undone.`
          : `Remove ${target.label || "this item"} from this product?`
      }
      confirmLabel={isProduct ? "Yes, delete" : "Yes, remove"}
      onConfirm={onConfirm}
      onCancel={onClose}
    />
  );
}

/* ------------------------------------------------------------------
   The page
------------------------------------------------------------------- */

export default function Products() {
  const navigate = useNavigate();
  const store = useCrud(seedProducts, (p) => p.id, "erp.products");

  const [selectedId, setSelectedId] = useState(store.rows[0]?.id);
  const [stepId, setStepId] = useState("details");
  const [query, setQuery] = useState("");
  const [prodForm, setProdForm] = useState(null); // { mode, values }
  const [lineForm, setLineForm] = useState(null); // { kind, mode, values }
  const [toDelete, setToDelete] = useState(null); // { type, kind, id, label }
  const [showEstimate, setShowEstimate] = useState(false);
  const [toast, setToast] = useState(null);
  const clearToast = useCallback(() => setToast(null), []);

  const customerNames = useMemo(() => getCustomerNames(), []);

  const current = store.rows.find((p) => p.id === selectedId) || store.rows[0] || null;
  const bom = current ? current.bom || [] : [];
  const artwork = current ? current.artwork || [] : [];

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return store.rows;
    return store.rows.filter((p) =>
      `${p.id} ${p.name} ${p.customer} ${p.category}`.toLowerCase().includes(q)
    );
  }, [store.rows, query]);

  const stepIndex = stepDefs.findIndex((s) => s.id === stepId);
  const lineKind = lineKinds[stepId]; // undefined on "details" and "approve"

  // ---------- Release checklist ----------
  const checks = current
    ? [
        {
          ok: Boolean(current.name && current.customer && current.size && current.structure),
          label: "Product details are complete",
          todo: "Fill in name, customer, size and material structure",
          step: "details",
        },
        {
          ok: bom.length > 0,
          label: "Bill of materials has materials",
          todo: "Add at least one material",
          step: "bom",
        },
        {
          ok: artwork.some((a) => a.status === "Approved"),
          label: "One artwork version is approved",
          todo: "Mark one artwork version as Approved",
          step: "artwork",
        },
      ]
    : [];
  const passed = checks.filter((c) => c.ok).length;
  const ready = checks.length > 0 && passed === checks.length;
  const approved = current ? current.status === "Approved" : false;

  // ---------- Products: create, edit, delete ----------
  const openNewProduct = () => setProdForm({ mode: "create", values: blankProduct(store.rows) });
  const openEditProduct = () => {
    if (current) setProdForm({ mode: "edit", values: current });
  };

  const saveProduct = (data) => {
    if (!prodForm) return;
    if (prodForm.mode === "create") {
      const row = { ...prodForm.values, ...data };
      store.create(row);
      setSelectedId(row.id);
      setStepId("bom");
      setToast({ kind: "ok", text: "Product created. Now add its materials." });
    } else if (current) {
      store.update(current.id, data);
      setToast({ kind: "ok", text: "Product updated" });
    }
    setProdForm(null);
  };

  // ---------- BOM and artwork lines ----------
  const openLineCreate = () => {
    if (!lineKind || !current) return;
    setLineForm({ kind: stepId, mode: "create", values: lineKind.blank(current) });
  };

  const openLineEdit = (id) => {
    if (!lineKind || !current) return;
    const found = (current[stepId] || []).find((l) => l.id === id);
    if (found) setLineForm({ kind: stepId, mode: "edit", values: found });
  };

  const saveLine = (data) => {
    if (!lineForm || !current) return;
    const key = lineForm.kind;
    const list = current[key] || [];

    let next =
      lineForm.mode === "create"
        ? [...list, { id: `L${Date.now()}`, ...data }]
        : list.map((l) => (l.id === lineForm.values.id ? { ...l, ...data } : l));

    // Only one artwork version can be Approved: the older one becomes Superseded
    if (key === "artwork" && data.status === "Approved") {
      const savedId =
        lineForm.mode === "create" ? next[next.length - 1].id : lineForm.values.id;
      next = next.map((l) =>
        l.id !== savedId && l.status === "Approved" ? { ...l, status: "Superseded" } : l
      );
    }

    store.update(current.id, { [key]: next });
    setToast({
      kind: "ok",
      text: `${lineKinds[key].noun} ${lineForm.mode === "create" ? "added" : "updated"}`,
    });
    setLineForm(null);
  };

  const confirmDelete = () => {
    if (!toDelete || !current) return;
    if (toDelete.type === "product") {
      store.remove(current.id);
      setStepId("details");
      setToast({ kind: "delete", text: "Product deleted" });
    } else {
      store.update(current.id, {
        [toDelete.kind]: (current[toDelete.kind] || []).filter((l) => l.id !== toDelete.id),
      });
      setToast({ kind: "delete", text: "Item removed" });
    }
    setToDelete(null);
  };

  // ---------- Approve and use ----------
  const approve = () => {
    if (!current || !ready) return;
    store.update(current.id, { status: "Approved" });
    setToast({ kind: "ok", text: "Product approved. It can now be costed." });
  };

  const backToDraft = () => {
    if (!current) return;
    store.update(current.id, { status: "Draft" });
    setToast({ kind: "ok", text: "Product moved back to Draft" });
  };

  const createEstimate = (data) => {
    if (!current) return;
    if (!(Number(data.qty) > 0)) {
      setToast({ kind: "delete", text: "Enter a quantity above 0" });
      return;
    }
    createEstimateFromProduct({ product: current, qty: data.qty, margin: data.margin });
    setShowEstimate(false);
    navigate("/estimation");
  };

  // ---------- Numbers for the top cards ----------
  const rows = store.rows;
  const approvedCount = rows.filter((p) => p.status === "Approved").length;
  const draftCount = rows.filter((p) => p.status === "Draft").length;
  const waitingArt = rows.reduce(
    (sum, p) =>
      sum + (p.artwork || []).filter((a) => a.status === "Draft" || a.status === "Sent to customer").length,
    0
  );

  const stepBadge = (id) => {
    if (!current) return "";
    if (id === "details") return `${current.colours} col`;
    if (id === "bom") return String(bom.length);
    if (id === "artwork") return String(artwork.length);
    return `${passed}/3`;
  };
  const stepList = stepDefs.map((s) => ({ ...s, count: stepBadge(s.id) }));

  // ---------- Step 1: details ----------
  const renderDetails = () => {
    const details = [
      { icon: Hash, color: "indigo", label: "Product code", value: current.id },
      { icon: Building2, color: "violet", label: "Customer", value: current.customer },
      { icon: Tag, color: "pink", label: "Category", value: current.category },
      { icon: Package, color: "teal", label: "Pouch type", value: current.pouchType },
      { icon: Ruler, color: "orange", label: "Size", value: current.size || "-" },
      { icon: Layers, color: "cyan", label: "Material structure", value: current.structure || "-" },
      { icon: Palette, color: "rose", label: "Printing colours", value: `${current.colours} colours` },
      { icon: Printer, color: "blue", label: "Printing method", value: current.printMethod },
      { icon: Link2, color: "green", label: "Lamination", value: current.lamination || "-" },
      { icon: Boxes, color: "yellow", label: "Packing", value: current.packing || "-" },
    ];

    return (
      <Panel
        title="Product details"
        subtitle="The master record for this product"
        help="This is the product master. Production, estimation and quality all read these details, so keep them correct."
        action={
          <button type="button" className="btn btn-ghost btn-sm" onClick={openEditProduct}>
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

  // ---------- Steps 2 and 3: BOM table and artwork cards ----------
  const renderLines = () => {
    if (!lineKind || !current) return null;

    const addButton = (
      <button type="button" className="btn btn-primary btn-sm" onClick={openLineCreate}>
        <Plus size={14} />
        Add {lineKind.noun.toLowerCase()}
      </button>
    );

    const emptyBox = (
      <div className="est-empty">
        <p>Nothing added yet.</p>
        <button type="button" className="btn btn-primary" onClick={openLineCreate}>
          <Plus size={16} />
          Add {lineKind.noun.toLowerCase()}
        </button>
      </div>
    );

    let body;

    if (stepId === "bom") {
      const columns = [
        ...lineKind.columns,
        {
          key: "_actions",
          label: "Actions",
          render: (_, row) => (
            <RowActions
              onEdit={() => openLineEdit(row.id)}
              onDelete={() =>
                setToDelete({ type: "line", kind: "bom", id: row.id, label: row.material })
              }
            />
          ),
        },
      ];
      body =
        bom.length === 0 ? (
          emptyBox
        ) : (
          <>
            <DataTable columns={columns} rows={bom} rowKey="id" />
            <div className="line-total">
              <span>Material cost for 1,000 units (with wastage)</span>
              <b>{money(bomCostPer1000(bom))}</b>
            </div>
          </>
        );
    } else {
      body =
        artwork.length === 0 ? (
          emptyBox
        ) : (
          <div className="rc-grid">
            {artwork.map((a) => (
              <RecordCard
                key={a.id}
                color={artColor[a.status] || "violet"}
                icon={Palette}
                title={`Artwork ${a.version}`}
                subtitle={a.file || "No file name"}
                pill={a.status}
                fields={[
                  { icon: CalendarDays, label: "Date", value: a.date || "-" },
                  { icon: Palette, label: "Colours", value: `${a.colours} colours` },
                  { icon: FileText, label: "Notes", value: a.notes || "-" },
                ]}
                onEdit={() => openLineEdit(a.id)}
                onDelete={() =>
                  setToDelete({
                    type: "line",
                    kind: "artwork",
                    id: a.id,
                    label: `artwork ${a.version}`,
                  })
                }
              />
            ))}
          </div>
        );
    }

    return (
      <Panel title={lineKind.title} subtitle={lineKind.subtitle} help={lineKind.help} action={addButton}>
        <div className="est-hint">
          <Info size={16} />
          <p>{lineKind.help}</p>
        </div>
        {body}
      </Panel>
    );
  };

  // ---------- Step 4: approve and use ----------
  const renderApprove = () => (
    <>
      <Panel
        title="Approve this product"
        subtitle={`${passed} of ${checks.length} checks done`}
        help="A product can be used for costing and production only after it is approved. Finish every check below, then press Approve."
      >
        <ul className="check-list">
          {checks.map((c) => (
            <li key={c.label} className={`check ${c.ok ? "ok" : "todo"}`}>
              <span className={`check-ico ${c.ok ? "grad-green" : "grad-orange"}`}>
                {c.ok ? <CheckCircle2 size={18} /> : <Circle size={18} />}
              </span>
              <span className="check-text">
                <strong>{c.label}</strong>
                <small>{c.ok ? "Done" : c.todo}</small>
              </span>
              {!c.ok && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStepId(c.step)}>
                  Fix this
                </button>
              )}
            </li>
          ))}
        </ul>

        <div className="quote-actions">
          {approved ? (
            <>
              <span className="badge badge-green">Approved</span>
              <button type="button" className="btn btn-ghost" onClick={backToDraft}>
                Move back to Draft
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-primary" disabled={!ready} onClick={approve}>
                <ShieldCheck size={16} />
                Approve product
              </button>
              {!ready && <small>Finish all checks first.</small>}
            </>
          )}
        </div>
      </Panel>

      <Panel
        title="Use this product"
        subtitle="Next step in the business flow"
        help="Estimation works out the cost and the quote price. It copies the materials from this product's bill of materials."
      >
        <div className="est-hint">
          <Info size={16} />
          <p>
            Creating an estimate copies the materials and wastage from the BOM, scaled to the quantity
            you enter. Then you add process, tooling and other costs in Estimation.
          </p>
        </div>
        <div className="quote-actions">
          <button
            type="button"
            className="btn btn-primary"
            disabled={!approved}
            onClick={() => setShowEstimate(true)}
          >
            <Calculator size={16} />
            Create estimate
          </button>
          <Link to="/estimation" className="btn btn-ghost">
            Open Estimation
          </Link>
          {!approved && <small>Approve the product first.</small>}
        </div>
      </Panel>
    </>
  );

  // ---------- Page ----------
  return (
    <div className="est">
      <PageHeader
        icon={Boxes}
        title="Product and Artwork"
        description="Keep every product, its materials and its approved design in one place."
      >
        <button type="button" className="btn btn-primary" onClick={openNewProduct}>
          <Plus size={16} />
          New product
        </button>
      </PageHeader>

      <div className="stats-grid">
        <StatCard icon={Boxes} tone="purple" value={rows.length} label="Total Products"
          help="All products in the product master." />
        <StatCard icon={ShieldCheck} tone="green" value={approvedCount} label="Approved Products"
          help="Products that can be costed and produced." />
        <StatCard icon={Pencil} tone="amber" value={draftCount} label="Drafts To Finish"
          help="Products still missing details, materials or an approved artwork." />
        <StatCard icon={Palette} tone="blue" value={waitingArt} label="Artwork Awaiting Approval"
          help="Artwork versions in Draft or sent to the customer, not yet approved." />
      </div>

      {!current ? (
        <Panel>
          <div className="est-empty">
            <p>No products yet. Create your first one.</p>
            <button type="button" className="btn btn-primary" onClick={openNewProduct}>
              <Plus size={16} />
              New product
            </button>
          </div>
        </Panel>
      ) : (
        <div className="est-layout">
          {/* Left: product list */}
          <div className="prd-side">
            <label className="prd-search">
              <Search size={16} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
              />
            </label>

            <div className="est-list">
              {visible.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`est-item ${p.id === current.id ? "active" : ""}`}
                  onClick={() => {
                    setSelectedId(p.id);
                    setStepId("details");
                  }}
                >
                  <span className={`est-bar grad-${statusColor[p.status] || "blue"}`} />
                  <span className="est-main">
                    <strong>{p.name}</strong>
                    <em>
                      {p.id} - {p.customer}
                    </em>
                  </span>
                  <span className="est-side">
                    <b>{(p.bom || []).length} items</b>
                    <StatusBadge status={p.status} />
                  </span>
                </button>
              ))}
              {visible.length === 0 && <p className="prd-none">No product matches your search.</p>}
            </div>
          </div>

          {/* Right: the open product */}
          <div className="est-detail">
            <div className={`est-hero grad-${statusColor[current.status] || "blue"}`}>
              <div>
                <h2>{current.name}</h2>
                <p>
                  {current.id} - {current.customer}
                </p>
                <div className="est-chips">
                  <span>{current.size}</span>
                  <span>{current.structure}</span>
                  <span>{current.colours} colours</span>
                </div>
              </div>
              <div className="est-hero-price">
                <small>Status</small>
                <strong>{current.status}</strong>
                <div className="est-hero-actions">
                  <button type="button" className="btn btn-sm btn-glass" onClick={openEditProduct}>
                    <Pencil size={14} />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-glass"
                    onClick={() => setToDelete({ type: "product" })}
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </div>

            <StepFlow steps={stepList} activeId={stepId} onSelect={setStepId} compact />

            {stepId === "details" && renderDetails()}
            {lineKind && renderLines()}
            {stepId === "approve" && renderApprove()}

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

      {/* Pop-up windows. They show nothing until opened. */}
      <ProductFormModal
        form={prodForm}
        customerNames={customerNames}
        onSubmit={saveProduct}
        onClose={() => setProdForm(null)}
      />
      <LineFormModal form={lineForm} onSubmit={saveLine} onClose={() => setLineForm(null)} />
      <EstimateModal
        product={showEstimate ? current : null}
        onSubmit={createEstimate}
        onClose={() => setShowEstimate(false)}
      />
      <DeleteModal
        target={toDelete}
        product={current}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />

      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}