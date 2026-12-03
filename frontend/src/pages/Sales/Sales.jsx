import { useCallback, useMemo, useState } from "react";
import {
  Briefcase,
  Users,
  MessageSquareText,
  FileText,
  FileSignature,
  Search,
  Info,
  LayoutGrid,
  List,
  Building2,
  UserRound,
  Phone,
  CalendarClock,
  IndianRupee,
  Package,
  Palette,
  CalendarDays,
  Layers,
  ClipboardList,
  Truck,
  Factory,
  Plus,
  RotateCcw,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Panel from "../../components/common/Panel";
import StatCard from "../../components/common/StatCard";
import StepFlow from "../../components/common/StepFlow";
import RecordCard from "../../components/common/RecordCard";
import DataTable from "../../components/common/DataTable";
import StatusBadge from "../../components/common/StatusBadge";
import RowActions from "../../components/common/RowActions";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useCrud from "../../hooks/useCrud";
import { nextId, todayShort } from "../../utils/ids";
import { formatINR } from "../../data/dashboardData";
import { customers, enquiries, quotations, orders, enquiryStages } from "../../data/salesData";
import "./Sales.css";

const money = (v) => formatINR(v);
const number = (v) => Number(v).toLocaleString("en-IN");
const badge = (v) => <StatusBadge status={v} />;

const keyById = (r) => r.id;
const keyByIdRev = (r) => r.id + r.rev; // a quotation can have many revisions

const stageColor = {
  New: "blue",
  Assigned: "indigo",
  "Under Estimation": "yellow",
  Quoted: "violet",
  Negotiation: "orange",
  Won: "green",
  Lost: "rose",
};
const quoteColor = {
  Draft: "yellow",
  Sent: "violet",
  Revised: "indigo",
  Approved: "green",
  Rejected: "rose",
};
const orderColor = {
  Confirmed: "teal",
  "In Production": "orange",
  "Ready to Dispatch": "cyan",
  Dispatched: "green",
};
const orderProgress = {
  Confirmed: 25,
  "In Production": 60,
  "Ready to Dispatch": 85,
  Dispatched: 100,
};

const steps = [
  {
    id: "customers",
    title: "Know the customer",
    text: "Who is buying from us?",
    icon: Users,
    color: "violet",
    noun: "Customer",
    addLabel: "Add Customer",
    getKey: keyById,
    labelOf: (r) => r.name,
    help: "Everyone we sell to. Credit limit is the most we allow them to owe. The bar shows how much of that limit they are using.",
    // Form: each item here becomes one input in the pop-up
    fields: [
      { name: "name", label: "Customer name", type: "text", required: true, wide: true, placeholder: "e.g. ABC Foods" },
      { name: "type", label: "Customer type", type: "select", options: ["Domestic", "Export"] },
      { name: "status", label: "Status", type: "select", options: ["Active", "Inactive"] },
      { name: "contact", label: "Contact person", type: "text", required: true },
      { name: "phone", label: "Phone", type: "text", required: true },
      { name: "terms", label: "Payment terms", type: "select", options: ["Advance", "15 days", "30 days", "45 days"], hint: "How long the customer gets to pay" },
      { name: "creditLimit", label: "Credit limit (₹)", type: "number", hint: "Most money we allow them to owe" },
      { name: "outstanding", label: "Owes us now (₹)", type: "number" },
    ],
    // Starting values for a new record (id is made automatically)
    blank: (rows) => ({
      id: nextId(rows, "CUS-", 3),
      name: "", type: "Domestic", status: "Active", contact: "", phone: "",
      terms: "30 days", creditLimit: 0, outstanding: 0,
    }),
    columns: [
      { key: "id", label: "ID", className: "mono" },
      { key: "name", label: "Customer" },
      { key: "type", label: "Type" },
      { key: "contact", label: "Contact Person" },
      { key: "phone", label: "Phone" },
      { key: "terms", label: "Payment Terms" },
      { key: "creditLimit", label: "Credit Limit", render: money },
      { key: "outstanding", label: "Owes Us", render: money },
      { key: "status", label: "Status", render: badge },
    ],
    card: (r) => ({
      color: r.type === "Export" ? "cyan" : "violet",
      icon: Building2,
      title: r.name,
      subtitle: `${r.id} - ${r.type}`,
      pill: r.status,
      fields: [
        { icon: UserRound, label: "Contact", value: r.contact },
        { icon: Phone, label: "Phone", value: r.phone },
        { icon: CalendarClock, label: "Pays in", value: r.terms },
        { icon: IndianRupee, label: "Owes us", value: money(r.outstanding) },
      ],
      progress: {
        value: r.creditLimit ? Math.min(100, Math.round((r.outstanding / r.creditLimit) * 100)) : 0,
        label: `Credit used (limit ${money(r.creditLimit)})`,
      },
    }),
  },
  {
    id: "enquiries",
    title: "Take the enquiry",
    text: "What do they want, and by when?",
    icon: MessageSquareText,
    color: "blue",
    noun: "Enquiry",
    addLabel: "Add Enquiry",
    getKey: keyById,
    labelOf: (r) => `${r.id} (${r.product})`,
    help: "Requests from customers asking for a price. Each enquiry moves forward from New to Won or Lost. Use the stage buttons to filter.",
    fields: [
      { name: "customer", label: "Customer", type: "select", options: "customers", required: true },
      { name: "salesperson", label: "Salesperson", type: "select", options: ["Suresh", "Madhavi"] },
      { name: "product", label: "Product", type: "text", required: true, wide: true, placeholder: "e.g. Snack Pouch 180x250" },
      { name: "qty", label: "Quantity (units)", type: "number" },
      { name: "colours", label: "Printing colours", type: "number" },
      { name: "delivery", label: "Needed by", type: "text", placeholder: "e.g. 20 Jan" },
      { name: "status", label: "Stage", type: "select", options: enquiryStages },
    ],
    blank: (rows) => ({
      id: nextId(rows, "ENQ-2026-", 4),
      date: todayShort(),
      customer: "", salesperson: "Suresh", product: "", qty: 0, colours: 1, delivery: "", status: "New",
    }),
    columns: [
      { key: "id", label: "Enquiry No.", className: "mono" },
      { key: "date", label: "Date" },
      { key: "customer", label: "Customer" },
      { key: "product", label: "Product", className: "muted" },
      { key: "qty", label: "Quantity", render: number },
      { key: "colours", label: "Colours" },
      { key: "delivery", label: "Needed By" },
      { key: "salesperson", label: "Salesperson" },
      { key: "status", label: "Stage", render: badge },
    ],
    card: (r) => {
      const index = enquiryStages.indexOf(r.status);
      const lost = r.status === "Lost";
      return {
        color: stageColor[r.status] || "blue",
        icon: Package,
        title: r.product,
        subtitle: r.id,
        pill: r.status,
        fields: [
          { icon: Building2, label: "Customer", value: r.customer },
          { icon: Package, label: "Quantity", value: `${number(r.qty)} units` },
          { icon: Palette, label: "Colours", value: `${r.colours} colours` },
          { icon: CalendarDays, label: "Needed by", value: r.delivery || "-" },
          { icon: UserRound, label: "Salesperson", value: r.salesperson },
          { icon: CalendarClock, label: "Received", value: r.date },
        ],
        progress: {
          value: lost ? 100 : Math.round(((index + 1) / 6) * 100),
          label: lost ? "Closed as lost" : `Stage ${index + 1} of 6`,
        },
      };
    },
  },
  {
    id: "quotations",
    title: "Send the price",
    text: "Quote the cost. Every revision is kept.",
    icon: FileText,
    color: "pink",
    noun: "Quotation",
    addLabel: "Add Quotation",
    getKey: keyByIdRev,
    labelOf: (r) => `${r.id} ${r.rev}`,
    help: "Price offers we sent. When a customer asks for changes we make a new revision (Rev 01, Rev 02). Old versions are never overwritten.",
    fields: [
      { name: "customer", label: "Customer", type: "select", options: "customers", required: true, wide: true },
      { name: "amount", label: "Amount before tax (₹)", type: "number", required: true },
      { name: "validity", label: "Valid till", type: "text", placeholder: "e.g. 15 Dec" },
      { name: "status", label: "Status", type: "select", options: ["Draft", "Sent", "Revised", "Approved", "Rejected"] },
    ],
    blank: (rows) => ({
      id: nextId(rows, "QUO-2026-", 4),
      rev: "Rev 01",
      customer: "", amount: 0, validity: "", status: "Draft",
    }),
    columns: [
      { key: "id", label: "Quotation No.", className: "mono" },
      { key: "rev", label: "Revision" },
      { key: "customer", label: "Customer" },
      { key: "amount", label: "Amount (before tax)", render: money },
      { key: "validity", label: "Valid Till" },
      { key: "status", label: "Status", render: badge },
    ],
    card: (r) => ({
      color: quoteColor[r.status] || "violet",
      icon: FileText,
      title: r.id,
      subtitle: "Price offer",
      pill: r.status,
      fields: [
        { icon: Building2, label: "Customer", value: r.customer },
        { icon: Layers, label: "Revision", value: r.rev },
        { icon: IndianRupee, label: "Amount (before tax)", value: money(r.amount) },
        { icon: CalendarDays, label: "Valid till", value: r.validity || "-" },
      ],
    }),
  },
  {
    id: "orders",
    title: "Confirm the order",
    text: "Customer said yes. The factory can start.",
    icon: FileSignature,
    color: "green",
    noun: "Order",
    addLabel: "Add Order",
    getKey: keyById,
    labelOf: (r) => `${r.id} (${r.product})`,
    help: "Confirmed orders. A sales order is created from the customer's purchase order, and it creates the job card for the factory.",
    fields: [
      { name: "customer", label: "Customer", type: "select", options: "customers", required: true },
      { name: "customerPO", label: "Customer PO number", type: "text", required: true },
      { name: "product", label: "Product", type: "text", required: true, wide: true },
      { name: "qty", label: "Quantity (units)", type: "number" },
      { name: "value", label: "Order value (₹)", type: "number" },
      { name: "delivery", label: "Delivery date", type: "text", placeholder: "e.g. 20 Jan" },
      { name: "job", label: "Job card number", type: "text", hint: "Fill this when the factory job is created" },
      { name: "status", label: "Status", type: "select", options: ["Confirmed", "In Production", "Ready to Dispatch", "Dispatched"] },
    ],
    blank: (rows) => ({
      id: nextId(rows, "SO-2026-", 4),
      customer: "", customerPO: "", product: "", qty: 0, value: 0, delivery: "", job: "", status: "Confirmed",
    }),
    columns: [
      { key: "id", label: "Order No.", className: "mono" },
      { key: "customerPO", label: "Customer PO" },
      { key: "customer", label: "Customer" },
      { key: "product", label: "Product", className: "muted" },
      { key: "qty", label: "Quantity", render: number },
      { key: "value", label: "Order Value", render: money },
      { key: "delivery", label: "Delivery" },
      { key: "job", label: "Job Card", className: "mono" },
      { key: "status", label: "Status", render: badge },
    ],
    card: (r) => ({
      color: orderColor[r.status] || "teal",
      icon: FileSignature,
      title: r.product,
      subtitle: r.id,
      pill: r.status,
      fields: [
        { icon: Building2, label: "Customer", value: r.customer },
        { icon: ClipboardList, label: "Customer PO", value: r.customerPO },
        { icon: Package, label: "Quantity", value: `${number(r.qty)} units` },
        { icon: IndianRupee, label: "Order value", value: money(r.value) },
        { icon: Truck, label: "Delivery", value: r.delivery || "-" },
        { icon: Factory, label: "Job card", value: r.job || "-" },
      ],
      progress: { value: orderProgress[r.status] ?? 0, label: "Order progress" },
    }),
  },
];

export default function Sales() {
  // One store per list. Each store has: rows, create, update, remove, reset
  const stores = {
    customers: useCrud(customers, keyById, "erp.sales.customers"),
    enquiries: useCrud(enquiries, keyById, "erp.sales.enquiries"),
    quotations: useCrud(quotations, keyByIdRev, "erp.sales.quotations"),
    orders: useCrud(orders, keyById, "erp.sales.orders"),
  };

  const [tab, setTab] = useState("customers");
  const [view, setView] = useState("cards");
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("All");
  const [form, setForm] = useState(null); // { mode: "create" | "edit", initial: {...} }
  const [toDelete, setToDelete] = useState(null);
  const [toast, setToast] = useState(null);
  const clearToast = useCallback(() => setToast(null), []);

  const active = steps.find((s) => s.id === tab);
  const store = stores[tab];

  // Customer drop-down list for enquiry, quotation and order forms
  const customerNames = stores.customers.rows.map((c) => c.name);
  const formFields = active.fields.map((f) =>
    f.options === "customers" ? { ...f, options: customerNames } : f
  );

  // R: read, filter and search
  const rows = useMemo(() => {
    let list = store.rows;
    if (tab === "enquiries" && stage !== "All") {
      list = list.filter((r) => r.status === stage);
    }
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((r) => Object.values(r).join(" ").toLowerCase().includes(q));
    }
    return list;
  }, [store.rows, tab, stage, query]);

  const changeStep = (id) => {
    setTab(id);
    setQuery("");
    setStage("All");
  };

  // C: open the empty form
  const openCreate = () => setForm({ mode: "create", initial: active.blank(store.rows) });

  // U: open the form with the record's values
  const openEdit = (row) => setForm({ mode: "edit", initial: row });

  // C + U: when Save is pressed
  const save = (values) => {
    if (form.mode === "create") {
      store.create({ ...form.initial, ...values });
      setToast({ kind: "ok", text: `${active.noun} added` });
    } else {
      store.update(active.getKey(form.initial), values);
      setToast({ kind: "ok", text: `${active.noun} updated` });
    }
    setForm(null);
  };

  // D: when "Yes, delete" is pressed
  const confirmDelete = () => {
    store.remove(active.getKey(toDelete));
    setToDelete(null);
    setToast({ kind: "delete", text: `${active.noun} deleted` });
  };

  const resetAll = () => {
    Object.values(stores).forEach((s) => s.reset());
    setToast({ kind: "ok", text: "Demo data restored" });
  };

  const columns = [
    ...active.columns,
    {
      key: "_actions",
      label: "Actions",
      render: (_, row) => (
        <RowActions onEdit={() => openEdit(row)} onDelete={() => setToDelete(row)} />
      ),
    },
  ];

  const stepList = steps.map((s) => ({ ...s, count: stores[s.id].rows.length }));

  const activeCustomers = stores.customers.rows.filter((c) => c.status === "Active").length;
  const openEnquiries = stores.enquiries.rows.filter((e) => e.status !== "Won" && e.status !== "Lost").length;
  const quotesWaiting = stores.quotations.rows.filter((q) => q.status === "Sent").length;
  const ordersRunning = stores.orders.rows.filter((o) => o.status !== "Dispatched").length;

  return (
    <div className="sales">
      <PageHeader
        icon={Briefcase}
        title="Sales and CRM"
        description="Follow the 4 steps below, from knowing the customer to confirming the order."
      >
        <button type="button" className="btn btn-ghost" onClick={resetAll}>
          <RotateCcw size={15} />
          Reset demo data
        </button>
      </PageHeader>

      <div className="stats-grid">
        <StatCard icon={Users} tone="green" value={activeCustomers} label="Active Customers"
          help="Customers we are currently doing business with." />
        <StatCard icon={MessageSquareText} tone="blue" value={openEnquiries} label="Open Enquiries"
          help="Enquiries that are not yet won or lost. These need follow-up." />
        <StatCard icon={FileText} tone="amber" value={quotesWaiting} label="Quotes Awaiting Reply"
          help="Quotations sent to customers who have not answered yet." />
        <StatCard icon={FileSignature} tone="purple" value={ordersRunning} label="Orders In Progress"
          help="Confirmed orders that are not yet dispatched." />
      </div>

      <StepFlow steps={stepList} activeId={tab} onSelect={changeStep} />

      <div className="hint">
        <Info size={16} />
        <p>{active.help}</p>
      </div>

      <Panel>
        <div className="toolbar">
          <label className="search">
            <Search size={16} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${active.title.toLowerCase()}...`}
            />
          </label>
          <div className="toolbar-right">
            <span className="count">{rows.length} shown</span>
            <div className="view-toggle" role="group" aria-label="Change view">
              <button
                className={`vt ${view === "cards" ? "active" : ""}`}
                onClick={() => setView("cards")}
                title="Card view"
              >
                <LayoutGrid size={15} />
                Cards
              </button>
              <button
                className={`vt ${view === "table" ? "active" : ""}`}
                onClick={() => setView("table")}
                title="Table view"
              >
                <List size={15} />
                Table
              </button>
            </div>
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} />
              {active.addLabel}
            </button>
          </div>
        </div>

        {tab === "enquiries" && (
          <div className="chips">
            {["All", ...enquiryStages].map((s) => (
              <button
                key={s}
                className={`chip ${stage === s ? "active" : ""}`}
                onClick={() => setStage(s)}
              >
                {s}
                <b>
                  {s === "All"
                    ? stores.enquiries.rows.length
                    : stores.enquiries.rows.filter((e) => e.status === s).length}
                </b>
              </button>
            ))}
          </div>
        )}

        {rows.length === 0 ? (
          <div className="empty">
            <p>No records found.</p>
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} />
              {active.addLabel}
            </button>
          </div>
        ) : view === "cards" ? (
          <div className="rc-grid">
            {rows.map((r) => (
              <RecordCard
                key={active.getKey(r)}
                {...active.card(r)}
                onEdit={() => openEdit(r)}
                onDelete={() => setToDelete(r)}
              />
            ))}
          </div>
        ) : (
          <DataTable columns={columns} rows={rows} rowKey={active.getKey} />
        )}
      </Panel>

      {/* Create / Edit window */}
      <Modal
        open={Boolean(form)}
        title={form?.mode === "edit" ? `Edit ${active.noun.toLowerCase()}` : active.addLabel}
        subtitle={
          form?.mode === "edit"
            ? `Change the details and press Save changes. (${form.initial.id})`
            : "Fill in the details and press Save. Fields with * are required."
        }
        onClose={() => setForm(null)}
      >
        {form && (
          <RecordForm
            key={form.mode + active.getKey(form.initial)}
            fields={formFields}
            initial={form.initial}
            submitLabel={form.mode === "edit" ? "Save changes" : "Save"}
            onSubmit={save}
            onCancel={() => setForm(null)}
          />
        )}
      </Modal>

      {/* Delete window */}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete ${active.noun.toLowerCase()}?`}
        message={
          toDelete
            ? `You are about to delete ${active.labelOf(toDelete)}. This cannot be undone.`
            : ""
        }
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />

      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}