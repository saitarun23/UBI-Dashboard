import { useMemo, useState } from "react";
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
  Wallet,
  IndianRupee,
  Package,
  Palette,
  CalendarDays,
  Layers,
  ClipboardList,
  Truck,
  Factory,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Panel from "../../components/common/Panel";
import StatCard from "../../components/common/StatCard";
import StepFlow from "../../components/common/StepFlow";
import RecordCard from "../../components/common/RecordCard";
import DataTable from "../../components/common/DataTable";
import StatusBadge from "../../components/common/StatusBadge";
import { formatINR } from "../../data/dashboardData";
import { customers, enquiries, quotations, orders, enquiryStages } from "../../data/salesData";
import "./Sales.css";

const money = (v) => formatINR(v);
const number = (v) => v.toLocaleString("en-IN");
const badge = (v) => <StatusBadge status={v} />;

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
    rows: customers,
    rowKey: "id",
    help: "Everyone we sell to. Credit limit is the most we allow them to owe. The bar shows how much of that limit they are using.",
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
        value: Math.round((r.outstanding / r.creditLimit) * 100),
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
    rows: enquiries,
    rowKey: "id",
    help: "Requests from customers asking for a price. Each enquiry moves forward from New to Won or Lost. Use the stage buttons to filter.",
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
        color: stageColor[r.status],
        icon: Package,
        title: r.product,
        subtitle: r.id,
        pill: r.status,
        fields: [
          { icon: Building2, label: "Customer", value: r.customer },
          { icon: Package, label: "Quantity", value: `${number(r.qty)} units` },
          { icon: Palette, label: "Colours", value: `${r.colours} colours` },
          { icon: CalendarDays, label: "Needed by", value: r.delivery },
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
    rows: quotations,
    rowKey: (r) => r.id + r.rev,
    help: "Price offers we sent. When a customer asks for changes we make a new revision (Rev 01, Rev 02). Old versions are never overwritten.",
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
        { icon: CalendarDays, label: "Valid till", value: r.validity },
      ],
    }),
  },
  {
    id: "orders",
    title: "Confirm the order",
    text: "Customer said yes. The factory can start.",
    icon: FileSignature,
    color: "green",
    rows: orders,
    rowKey: "id",
    help: "Confirmed orders. A sales order is created from the customer's purchase order, and it creates the job card for the factory.",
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
        { icon: Truck, label: "Delivery", value: r.delivery },
        { icon: Factory, label: "Job card", value: r.job },
      ],
      progress: { value: orderProgress[r.status] ?? 0, label: "Order progress" },
    }),
  },
];

export default function Sales() {
  const [tab, setTab] = useState("customers");
  const [view, setView] = useState("cards");
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("All");

  const active = steps.find((s) => s.id === tab);
  const keyOf = (r) =>
    typeof active.rowKey === "function" ? active.rowKey(r) : r[active.rowKey];

  const rows = useMemo(() => {
    let list = active.rows;
    if (tab === "enquiries" && stage !== "All") {
      list = list.filter((r) => r.status === stage);
    }
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((r) => Object.values(r).join(" ").toLowerCase().includes(q));
    }
    return list;
  }, [active, tab, stage, query]);

  const changeStep = (id) => {
    setTab(id);
    setQuery("");
    setStage("All");
  };

  const stepList = steps.map((s) => ({ ...s, count: s.rows.length }));

  const activeCustomers = customers.filter((c) => c.status === "Active").length;
  const openEnquiries = enquiries.filter((e) => e.status !== "Won" && e.status !== "Lost").length;
  const quotesWaiting = quotations.filter((q) => q.status === "Sent").length;
  const ordersRunning = orders.filter((o) => o.status !== "Dispatched").length;

  return (
    <div className="sales">
      <PageHeader
        icon={Briefcase}
        title="Sales and CRM"
        description="Follow the 4 steps below, from knowing the customer to confirming the order."
      />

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
                  {s === "All" ? enquiries.length : enquiries.filter((e) => e.status === s).length}
                </b>
              </button>
            ))}
          </div>
        )}

        {view === "cards" ? (
          rows.length > 0 ? (
            <div className="rc-grid">
              {rows.map((r) => (
                <RecordCard key={keyOf(r)} {...active.card(r)} />
              ))}
            </div>
          ) : (
            <p className="empty">No records found</p>
          )
        ) : (
          <DataTable columns={active.columns} rows={rows} rowKey={active.rowKey} />
        )}
      </Panel>
    </div>
  );
}