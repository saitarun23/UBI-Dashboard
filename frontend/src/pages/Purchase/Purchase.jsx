import { useCallback, useMemo, useState } from "react";
import {
  ShoppingCart,
  Plus,
  Search,
  RotateCcw,
  Users,
  ClipboardList,
  Info,
  Building2,
  UserRound,
  Phone,
  MapPin,
  Package,
  IndianRupee,
  Clock,
  ShieldCheck,
  Wallet,
  BellRing,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import RecordCard from "../../components/common/RecordCard";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import usePurchase from "../../hooks/usePurchase";
import { readInventory, writeInventory } from "../../utils/inventoryStore";
import { receiveGoods } from "../../data/inventoryActions";
import { stockOf, levelStatus, usageMap } from "../../data/inventoryData";
import { formatINR } from "../../data/dashboardData";
import { addDays, todayISO } from "../../utils/dates";
import {
  stages,
  reasons,
  departments,
  priorities,
  payModes,
  unitOptions,
  OTHER_ITEM,
  approvalLevels,
  quoteTotals,
  receivedQty,
  expectedPayable,
  matchCheck,
  caseValue,
  isLate,
  supplierStats,
  blankRequest,
  nextSupplierId,
  padNo,
} from "../../data/purchaseData";
import {
  createRequest,
  updateRequest,
  deleteRequest,
  startQuotes,
  addQuote,
  updateQuote,
  deleteQuote,
  selectQuote,
  createPo,
  editPo,
  approveNext,
  rejectApproval,
  sendPo,
  addReceipt,
  deleteReceipt,
  completeDelivery,
  saveInvoice,
  recordPayment,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from "../../data/purchaseActions";
import { Funnel, TrackerRow } from "./Tracker";
import CaseFile from "./CaseFile";
import GrnWizard from "../Inventory/GrnWizard";
import "./Purchase.css";

const money = (v) => formatINR(Math.round(Number(v) || 0));
const num = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const tabs = [
  {
    id: "requests",
    label: "Purchase requests",
    icon: ClipboardList,
    help: "Every request moves from left to right: Request, Quotes, Approval, Delivery, Invoice, Paid. Click a request to open its case file.",
  },
  {
    id: "suppliers",
    label: "Suppliers",
    icon: Users,
    help: "The companies we buy from. Orders, spend and on-time delivery are worked out from your real purchase orders.",
  },
];

/* ------------------------------------------------------------------
   Pop-up forms. Each returns nothing until it has something to show.
------------------------------------------------------------------- */

function RequestFormModal({ form, items, onSubmit, onClose }) {
  if (!form) return null;
  const editing = form.mode === "edit";

  const options = Array.from(
    new Set([OTHER_ITEM, ...items.map((i) => `${i.id} - ${i.name}`), form.values.item])
  );

  const fields = [
    { name: "item", label: "Material or item", type: "select", required: true, wide: true, options, hint: "Pick a stock item, or choose Other for something we do not stock" },
    { name: "name", label: "Item name (only for Other)", type: "text", wide: true, placeholder: "e.g. Annual servicing of Printing 01" },
    { name: "qty", label: "Quantity needed", type: "number", required: true },
    { name: "uom", label: "Unit (only for Other)", type: "select", options: unitOptions },
    { name: "estRate", label: "Estimated rate (₹ per unit)", type: "number", hint: "Leave 0 to use the standard rate" },
    { name: "neededBy", label: "Needed by", type: "date", required: true },
    { name: "reason", label: "Reason", type: "select", wide: true, options: reasons },
    { name: "department", label: "Department", type: "select", options: departments },
    { name: "priority", label: "Priority", type: "select", options: priorities },
    { name: "requestedBy", label: "Requested by", type: "text", required: true, placeholder: "e.g. Raju" },
    { name: "jobId", label: "For job (optional)", type: "text", placeholder: "e.g. JOB-2026-0142" },
  ];

  return (
    <Modal
      open
      title={editing ? "Edit purchase request" : "New purchase request"}
      subtitle={
        editing
          ? `Change the details and press Save changes. (${form.values.id})`
          : `Request number ${form.values.id} is made for you. Fields with * are required.`
      }
      onClose={onClose}
    >
      <RecordForm
        key={form.mode + form.values.id}
        fields={fields}
        initial={form.values}
        submitLabel={editing ? "Save changes" : "Create request"}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function QuoteFormModal({ form, suppliers, onSubmit, onClose }) {
  if (!form) return null;
  const editing = form.mode === "edit";

  const options = Array.from(
    new Set([...suppliers.map((s) => s.name), form.values.supplier].filter(Boolean))
  );

  const fields = [
    { name: "supplier", label: "Supplier", type: "select", required: true, wide: true, options },
    { name: "rate", label: `Rate (₹ per ${form.uom})`, type: "number", required: true },
    { name: "deliveryDays", label: "Delivery time (days)", type: "number", required: true },
    { name: "creditDays", label: "Credit period (days)", type: "number", hint: "How long we have to pay" },
    { name: "taxPct", label: "GST (%)", type: "number" },
    { name: "freight", label: "Freight (₹)", type: "number", hint: "0 if the supplier delivers free" },
    { name: "notes", label: "Notes", type: "text", wide: true, placeholder: "Anything the buyer should know" },
  ];

  return (
    <Modal
      open
      title={editing ? "Edit quote" : "Add a quote"}
      subtitle="Enter what the supplier quoted. Fields with * are required."
      onClose={onClose}
    >
      <RecordForm
        key={form.mode + (form.values.id || "new")}
        fields={fields}
        initial={form.values}
        submitLabel={editing ? "Save changes" : "Add quote"}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function PoFormModal({ form, onSubmit, onClose }) {
  if (!form) return null;

  const fields = [
    { name: "qty", label: `Quantity (${form.uom})`, type: "number", required: true },
    { name: "rate", label: `Rate (₹ per ${form.uom})`, type: "number", required: true },
    { name: "taxPct", label: "GST (%)", type: "number" },
    { name: "freight", label: "Freight (₹)", type: "number" },
    { name: "deliveryDate", label: "Delivery date", type: "date", required: true },
    { name: "paymentDays", label: "Payment terms (days)", type: "number" },
  ];

  return (
    <Modal
      open
      title={`Edit ${form.values.poId}`}
      subtitle="Changing the order restarts the approval chain."
      onClose={onClose}
    >
      <RecordForm
        key={form.values.poId}
        fields={fields}
        initial={form.values}
        submitLabel="Save order"
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function RejectModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  return (
    <Modal open title="Reject this order" subtitle="The order is cancelled and the request goes back to Quotes." onClose={onClose}>
      <RecordForm
        fields={[{ name: "reason", label: "Reason for rejecting", type: "text", required: true, wide: true, placeholder: "e.g. Price is too high" }]}
        initial={{ reason: "" }}
        submitLabel="Reject order"
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function DeliveryModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const fields = [
    { name: "received", label: `Quantity received (${form.uom})`, type: "number", required: true, hint: `Still expected: ${num(form.remaining)} ${form.uom}` },
    { name: "rejected", label: "Quantity rejected", type: "number" },
  ];
  return (
    <Modal open title="Record delivery" subtitle="For items that do not go into the warehouse stock list." onClose={onClose}>
      <RecordForm fields={fields} initial={{ received: "", rejected: 0 }} submitLabel="Save delivery" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function InvoiceModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const fields = [
    { name: "no", label: "Invoice number", type: "text", required: true, placeholder: "e.g. IK/2026/441" },
    { name: "date", label: "Invoice date", type: "date", required: true },
    { name: "amount", label: "Invoice total (₹)", type: "number", required: true, wide: true, hint: "The total on the invoice, including GST and freight" },
  ];
  return (
    <Modal open title="Supplier invoice" subtitle={`The amount is filled with what we expect to pay (${money(form.expected)}). Change it to what the invoice says.`} onClose={onClose}>
      <RecordForm key={form.values.no || "new"} fields={fields} initial={form.values} submitLabel="Save invoice" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function PaymentModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const fields = [
    { name: "mode", label: "Payment mode", type: "select", options: payModes },
    { name: "paidOn", label: "Paid on", type: "date", required: true },
    { name: "ref", label: "Payment reference", type: "text", required: true, wide: true, placeholder: "e.g. UTR number or cheque number" },
  ];
  return (
    <Modal open title="Record payment" subtitle={`Pay ${money(form.amount)} to ${form.supplier}.`} onClose={onClose}>
      <RecordForm fields={fields} initial={{ mode: payModes[0], paidOn: todayISO(), ref: "" }} submitLabel="Record payment" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function SupplierFormModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const editing = form.mode === "edit";
  const fields = [
    { name: "name", label: "Supplier name", type: "text", required: true, wide: true, placeholder: "e.g. Apex Films" },
    { name: "contact", label: "Contact person", type: "text", required: true },
    { name: "phone", label: "Phone", type: "text" },
    { name: "city", label: "City", type: "text" },
    { name: "supplies", label: "What they supply", type: "text", wide: true, placeholder: "e.g. PET, BOPP and barrier films" },
  ];
  return (
    <Modal
      open
      title={editing ? "Edit supplier" : "New supplier"}
      subtitle={editing ? `Change the details and press Save changes. (${form.values.id})` : `Code ${form.values.id} is made for you.`}
      onClose={onClose}
    >
      <RecordForm key={form.mode + form.values.id} fields={fields} initial={form.values} submitLabel={editing ? "Save changes" : "Create supplier"} onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function AskModal({ ask, onClose }) {
  if (!ask) return null;
  return (
    <ConfirmDialog
      open
      title={ask.title}
      message={ask.message}
      confirmLabel={ask.label}
      onConfirm={ask.run}
      onCancel={onClose}
    />
  );
}

/* ------------------------------------------------------------------
   The page
------------------------------------------------------------------- */

export default function Purchase() {
  const [p, setP, resetP] = usePurchase();
  const [inv, setInv] = useState(readInventory);

  const [tab, setTab] = useState("requests");
  const [openId, setOpenId] = useState(null);
  const [stageFilter, setStageFilter] = useState("");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const clearToast = useCallback(() => setToast(null), []);

  const ok = (text) => setToast({ kind: "ok", text });
  const warn = (text) => setToast({ kind: "warn", text });
  const closeModal = () => setModal(null);
  const at = (type) => (modal && modal.type === type ? modal : null);
  const now = () => Date.now();

  const req = p.requests.find((r) => r.id === openId) || null;
  const usage = useMemo(() => usageMap(inv.items, inv.lots), [inv]);

  // ---------- Numbers ----------
  const counts = {};
  const values = {};
  stages.forEach((s) => {
    counts[s] = 0;
    values[s] = 0;
  });
  p.requests.forEach((r) => {
    counts[r.stage] += 1;
    values[r.stage] += caseValue(r);
  });

  const openCount = p.requests.filter((r) => r.stage !== "Paid").length;
  const lateCount = p.requests.filter(isLate).length;
  const payable = p.requests
    .filter((r) => r.stage === "Invoice" && r.invoice)
    .reduce((s, r) => s + Number(r.invoice.amount), 0);

  // ---------- Reorder suggestions from Inventory ----------
  const openItemIds = new Set(p.requests.filter((r) => r.stage !== "Paid" && r.itemId).map((r) => r.itemId));
  const suggestions = inv.items
    .map((item) => ({ item, st: stockOf(item, inv.lots) }))
    .filter((x) => levelStatus(x.item, x.st.available) !== "OK" && !openItemIds.has(x.item.id))
    .map((x) => {
      const raw = Math.max(Number(x.item.reorder) * 2 - x.st.available, Number(x.item.perPos) || 1);
      return { ...x, qty: Math.ceil(raw / 10) * 10 };
    });

  const stockFor = (r) => {
    if (!r.itemId) return null;
    const item = inv.items.find((i) => i.id === r.itemId);
    if (!item) return null;
    const st = stockOf(item, inv.lots);
    return { available: st.available, reorder: item.reorder, status: levelStatus(item, st.available) };
  };

  // ---------- Requests ----------
  const openNewRequest = () =>
    setModal({ type: "request", mode: "create", values: { ...blankRequest(p.requests), item: OTHER_ITEM } });

  const openEditRequest = () => {
    if (!req) return;
    setModal({
      type: "request",
      mode: "edit",
      values: { ...req, item: req.itemId ? `${req.itemId} - ${req.name}` : OTHER_ITEM },
    });
  };

  const saveRequest = (data) => {
    if (!modal) return;
    const choice = String(data.item);
    const itemId = choice === OTHER_ITEM ? "" : choice.split(" - ")[0];
    const item = itemId ? inv.items.find((i) => i.id === itemId) : null;
    const name = item ? item.name : String(data.name).trim();
    if (!name) return warn("Enter the item name, because you chose Other.");
    if (!(Number(data.qty) > 0)) return warn("Quantity must be above 0.");

    const fields = {
      itemId,
      name,
      uom: item ? item.uom : data.uom,
      qty: Number(data.qty),
      estRate: Number(data.estRate) > 0 ? Number(data.estRate) : item ? Number(item.rate) : 0,
      reason: data.reason,
      department: data.department,
      requestedBy: data.requestedBy,
      neededBy: data.neededBy,
      priority: data.priority,
      jobId: data.jobId,
    };

    if (modal.mode === "create") {
      const base = { ...modal.values };
      delete base.item;
      const row = { ...base, ...fields };
      setP((s) => createRequest(s, row, now()));
      setOpenId(row.id);
      ok(`${row.id} created. Send it to suppliers when you are ready.`);
    } else {
      setP((s) => updateRequest(s, modal.values.id, fields, now()));
      ok("Request updated");
    }
    closeModal();
  };

  const createFromSuggestion = (item, qty) => {
    const row = {
      ...blankRequest(p.requests),
      itemId: item.id,
      name: item.name,
      uom: item.uom,
      qty,
      estRate: Number(item.rate),
      reason: reasons[0],
      department: "Stores",
      requestedBy: "Admin",
      priority: "Normal",
    };
    setP((s) => createRequest(s, row, now()));
    setOpenId(row.id);
    ok(`${row.id} created for ${item.name}.`);
  };

  const askDeleteRequest = () => {
    if (!req) return;
    setModal({
      type: "ask",
      title: "Delete this request?",
      message: `You are about to delete ${req.id} (${req.name}) with its quotes. This cannot be undone.`,
      label: "Yes, delete",
      run: () => {
        setP((s) => deleteRequest(s, req.id));
        setOpenId(null);
        closeModal();
        setToast({ kind: "delete", text: "Request deleted" });
      },
    });
  };

  const doStartQuotes = () => {
    if (!req) return;
    setP((s) => startQuotes(s, req.id, now()));
    ok("Marked as sent to suppliers. Add the quotes as they arrive.");
  };

  // ---------- Quotes ----------
  const openQuoteAdd = () => {
    if (!req) return;
    setModal({
      type: "quote",
      mode: "create",
      reqId: req.id,
      uom: req.uom,
      values: { supplier: "", rate: "", deliveryDays: 7, creditDays: 30, taxPct: 18, freight: 0, notes: "" },
    });
  };

  const openQuoteEdit = (qid) => {
    if (!req) return;
    const q = req.quotes.find((x) => x.id === qid);
    if (q) setModal({ type: "quote", mode: "edit", reqId: req.id, uom: req.uom, values: q });
  };

  const saveQuote = (data) => {
    if (!modal) return;
    const r = p.requests.find((x) => x.id === modal.reqId);
    if (!r) return;
    if (!(Number(data.rate) > 0)) return warn("Enter the rate. It must be above 0.");
    const duplicate = r.quotes.find(
      (q) => q.supplier === data.supplier && (modal.mode === "create" || q.id !== modal.values.id)
    );
    if (duplicate) return warn(`There is already a quote from ${data.supplier}. Edit that one instead.`);

    if (modal.mode === "create") {
      setP((s) => addQuote(s, r.id, { id: `Q${Date.now()}`, ...data }, now()));
      ok(`Quote from ${data.supplier} added`);
    } else {
      setP((s) => updateQuote(s, r.id, modal.values.id, data, now()));
      ok("Quote updated");
    }
    closeModal();
  };

  const askDeleteQuote = (qid) => {
    if (!req) return;
    const q = req.quotes.find((x) => x.id === qid);
    if (!q) return;
    setModal({
      type: "ask",
      title: "Remove this quote?",
      message: `Remove the quote from ${q.supplier}?`,
      label: "Yes, remove",
      run: () => {
        setP((s) => deleteQuote(s, req.id, qid, now()));
        closeModal();
        setToast({ kind: "delete", text: "Quote removed" });
      },
    });
  };

  const doSelectQuote = (qid) => {
    if (!req) return;
    setP((s) => selectQuote(s, req.id, qid, now()));
  };

  // ---------- Purchase order and approval ----------
  const doCreatePo = () => {
    if (!req) return;
    const q = req.quotes.find((x) => x.id === req.selectedQuoteId);
    if (!q) return warn("Select a quote first.");
    const levels = approvalLevels(quoteTotals(req.qty, q).total).length;
    setP((s) => createPo(s, req.id, now()));
    ok(`PO-2026-${padNo(p.seq.po + 1, 4)} drafted. It needs ${levels} approval${levels > 1 ? "s" : ""}.`);
  };

  const openPoEdit = () => {
    if (!req || !req.po) return;
    const po = req.po;
    setModal({
      type: "po",
      reqId: req.id,
      uom: req.uom,
      values: {
        poId: po.id,
        qty: po.qty,
        rate: po.rate,
        taxPct: po.taxPct,
        freight: po.freight,
        deliveryDate: po.deliveryDate,
        paymentDays: po.paymentDays,
      },
    });
  };

  const savePo = (data) => {
    if (!modal) return;
    if (!(Number(data.qty) > 0) || !(Number(data.rate) > 0)) return warn("Quantity and rate must be above 0.");
    setP((s) => editPo(s, modal.reqId, data, now()));
    closeModal();
    ok("Order updated. The approvals start again.");
  };

  const doApprove = () => {
    if (!req) return;
    const pending = req.approval.find((a) => a.status === "Pending");
    if (!pending) return;
    const last = req.approval.filter((a) => a.status === "Pending").length === 1;
    setP((s) => approveNext(s, req.id, now()));
    ok(last ? "Every approval is done. Send the order to the supplier." : `${pending.role} approved. The next approver is waiting.`);
  };

  const openReject = () => req && setModal({ type: "reject", reqId: req.id });

  const doReject = (data) => {
    if (!modal) return;
    setP((s) => rejectApproval(s, modal.reqId, data.reason, now()));
    closeModal();
    warn("Order rejected. The request is back at Quotes.");
  };

  const doSendPo = () => {
    if (!req || !req.po) return;
    setP((s) => sendPo(s, req.id, now()));
    ok(`${req.po.id} sent to ${req.po.supplier}`);
  };

  // ---------- Delivery ----------
  const overLimit = (r, add) => receivedQty(r) + add > Number(r.po.qty) * 1.1 + 1e-9;

  const openGrn = () => req && req.po && setModal({ type: "grn" });

  const doGrn = (data) => {
    if (!req || !req.po) return;
    const accepted = data.qc === "Rejected" ? 0 : Math.max(0, data.received - data.rejected);
    if (overLimit(req, accepted)) {
      return warn(`That is more than 10% above the ${num(req.po.qty)} ${req.uom} ordered. Check the delivery note.`);
    }
    const res = receiveGoods(inv, data, now());
    if (!res.grnId) return warn("That material is not in the stock list any more.");

    setInv(res.state);
    writeInventory(res.state);
    setP((s) =>
      addReceipt(
        s,
        req.id,
        {
          id: `R${Date.now()}`,
          ref: res.grnId,
          date: todayISO(),
          qty: accepted,
          rejected: data.qc === "Rejected" ? data.received : data.rejected,
          qc: data.qc,
          batch: data.supplierBatch,
        },
        now()
      )
    );
    closeModal();
    if (accepted > 0) ok(`${res.grnId} saved. ${num(accepted)} ${req.uom} is in the warehouse${data.qc === "On hold" ? " in quarantine" : ""}.`);
    else warn(`${res.grnId} saved as rejected. Nothing was added to stock.`);
  };

  const openManualDelivery = () => {
    if (!req || !req.po) return;
    setModal({ type: "delivery", reqId: req.id, uom: req.uom, remaining: Math.max(0, req.po.qty - receivedQty(req)) });
  };

  const saveDelivery = (data) => {
    if (!modal) return;
    const r = p.requests.find((x) => x.id === modal.reqId);
    if (!r || !r.po) return;
    const received = Number(data.received);
    const rejected = Number(data.rejected) || 0;
    if (!(received > 0)) return warn("Enter the quantity received.");
    if (rejected < 0 || rejected > received) return warn("Rejected cannot be more than received.");
    const accepted = received - rejected;
    if (overLimit(r, accepted)) {
      return warn(`That is more than 10% above the ${num(r.po.qty)} ${r.uom} ordered. Check the delivery note.`);
    }
    const n = r.receipts.filter((x) => String(x.ref).startsWith("DEL-")).length + 1;
    setP((s) =>
      addReceipt(
        s,
        r.id,
        {
          id: `R${Date.now()}`,
          ref: `DEL-${r.id.split("-").pop()}-${n}`,
          date: todayISO(),
          qty: accepted,
          rejected,
          qc: rejected > 0 ? "Partly rejected" : "Accepted",
          batch: "",
        },
        now()
      )
    );
    closeModal();
    ok("Delivery recorded");
  };

  const askDeleteReceipt = (rid) => {
    if (!req) return;
    setModal({
      type: "ask",
      title: "Remove this delivery record?",
      message: "This only removes the record here. Use it to correct a typing mistake.",
      label: "Yes, remove",
      run: () => {
        setP((s) => deleteReceipt(s, req.id, rid, now()));
        closeModal();
        setToast({ kind: "delete", text: "Delivery record removed" });
      },
    });
  };

  const doFinishDelivery = () => {
    if (!req || !req.po) return;
    const rec = receivedQty(req);
    if (rec <= 0) return warn("Nothing has been received yet.");
    const run = () => {
      setP((s) => completeDelivery(s, req.id, now()));
      closeModal();
      ok("Delivery finished. Now enter the supplier's invoice.");
    };
    if (rec < req.po.qty) {
      setModal({
        type: "ask",
        title: "Finish the delivery short?",
        message: `Only ${num(rec)} of ${num(req.po.qty)} ${req.uom} arrived. The supplier will be paid only for what arrived. Finish the delivery now?`,
        label: "Yes, finish short",
        run,
      });
    } else {
      run();
    }
  };

  // ---------- Invoice and payment ----------
  const openInvoice = () => {
    if (!req) return;
    const expected = Math.round(expectedPayable(req) * 100) / 100;
    setModal({
      type: "invoice",
      reqId: req.id,
      expected,
      values: req.invoice
        ? { no: req.invoice.no, date: req.invoice.date, amount: req.invoice.amount }
        : { no: "", date: todayISO(), amount: expected },
    });
  };

  const doSaveInvoice = (data) => {
    if (!modal) return;
    const r = p.requests.find((x) => x.id === modal.reqId);
    if (!r) return;
    if (!(Number(data.amount) > 0)) return warn("Enter the invoice total. It must be above 0.");
    const invoice = { no: data.no, date: data.date, amount: Number(data.amount) };
    const m = matchCheck({ ...r, invoice });
    setP((s) => saveInvoice(s, r.id, invoice, now()));
    closeModal();
    if (m && m.ok) ok("Invoice saved. It matches the goods received.");
    else warn("Invoice saved, but it does not match the goods received. Check it before paying.");
  };

  const openPay = () => {
    if (!req || !req.po) return;
    const m = matchCheck(req);
    if (!m || !m.ok) return warn("The invoice must match the goods received before you can pay it.");
    setModal({ type: "pay", reqId: req.id, amount: req.invoice.amount, supplier: req.po.supplier });
  };

  const doPay = (data) => {
    if (!modal) return;
    setP((s) => recordPayment(s, modal.reqId, { mode: data.mode, ref: data.ref, paidOn: data.paidOn }, now()));
    closeModal();
    ok("Payment recorded. This purchase is complete.");
  };

  // ---------- Suppliers ----------
  const openNewSupplier = () =>
    setModal({
      type: "supplier",
      mode: "create",
      values: { id: nextSupplierId(p.suppliers), name: "", contact: "", phone: "", city: "", supplies: "" },
    });

  const saveSupplier = (data) => {
    if (!modal) return;
    const clash = p.suppliers.find(
      (s) => s.name.toLowerCase() === data.name.toLowerCase() && s.id !== modal.values.id
    );
    if (clash) return warn(`${clash.name} is already in the supplier list.`);
    if (modal.mode === "create") {
      setP((s) => createSupplier(s, { id: modal.values.id, ...data }));
      ok(`${data.name} added`);
    } else {
      setP((s) => updateSupplier(s, modal.values.id, data));
      ok("Supplier updated");
    }
    closeModal();
  };

  const askDeleteSupplier = (sup) => {
    const used = p.requests.some(
      (r) => (r.po && r.po.supplier === sup.name) || r.quotes.some((q) => q.supplier === sup.name)
    );
    if (used) return warn(`${sup.name} appears in purchase requests, so it cannot be deleted.`);
    setModal({
      type: "ask",
      title: "Delete supplier?",
      message: `You are about to delete ${sup.name}. This cannot be undone.`,
      label: "Yes, delete",
      run: () => {
        setP((s) => deleteSupplier(s, sup.id));
        closeModal();
        setToast({ kind: "delete", text: "Supplier deleted" });
      },
    });
  };

  const resetAll = () => {
    resetP();
    setOpenId(null);
    setStageFilter("");
    ok("Demo data restored");
  };

  // ---------- Filtered request list ----------
  const q = query.trim().toLowerCase();
  const visible = p.requests
    .filter((r) => !stageFilter || r.stage === stageFilter)
    .filter(
      (r) =>
        !q ||
        `${r.id} ${r.name} ${r.department} ${r.requestedBy} ${r.po ? r.po.id + " " + r.po.supplier : ""}`
          .toLowerCase()
          .includes(q)
    )
    .slice()
    .sort((a, b) => (a.stage === "Paid") - (b.stage === "Paid") || a.neededBy.localeCompare(b.neededBy));

  const visibleSuppliers = p.suppliers.filter(
    (s) => !q || `${s.id} ${s.name} ${s.city} ${s.supplies}`.toLowerCase().includes(q)
  );

  const activeTab = tabs.find((x) => x.id === tab) || tabs[0];

  const api = {
    onBack: () => setOpenId(null),
    onEditRequest: openEditRequest,
    onDeleteRequest: askDeleteRequest,
    onStartQuotes: doStartQuotes,
    onAddQuote: openQuoteAdd,
    onEditQuote: openQuoteEdit,
    onDeleteQuote: askDeleteQuote,
    onSelectQuote: doSelectQuote,
    onCreatePo: doCreatePo,
    onEditPo: openPoEdit,
    onApprove: doApprove,
    onReject: openReject,
    onSendPo: doSendPo,
    onGrn: openGrn,
    onManualDelivery: openManualDelivery,
    onDeleteReceipt: askDeleteReceipt,
    onFinishDelivery: doFinishDelivery,
    onInvoice: openInvoice,
    onPay: openPay,
  };

  const grnReq = at("grn") && req && req.po ? req : null;

  return (
    <div className="pu">
      <PageHeader
        icon={ShoppingCart}
        title="Purchase and Procurement"
        description="Ask for quotes, compare suppliers, get approval, receive goods and pay the invoice."
      >
        <div className="pu-actions">
          <button type="button" className="btn btn-ghost" onClick={resetAll}>
            <RotateCcw size={15} />
            Reset demo data
          </button>
          <button type="button" className="btn btn-primary" onClick={openNewRequest}>
            <Plus size={16} />
            New request
          </button>
        </div>
      </PageHeader>

      {!req && (
        <>
          <div className="stats-grid">
            <StatCard icon={ClipboardList} tone="purple" value={openCount} label="Open Requests"
              help="Purchase requests that are not paid yet." />
            <StatCard icon={ShieldCheck} tone="amber" value={counts.Approval} label="Waiting For Approval"
              help="Purchase orders waiting for a manager, Finance or Management to approve." />
            <StatCard icon={Clock} tone="red" value={lateCount} label="Late Deliveries"
              help="Orders where the promised delivery date has passed and goods are still missing." />
            <StatCard icon={Wallet} tone="green" value={money(payable)} label="Invoices To Pay"
              help="Supplier invoices entered and waiting for payment." />
          </div>

          <div className="pu-tabs" role="tablist">
            {tabs.map((x) => {
              const Icon = x.icon;
              return (
                <button
                  key={x.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === x.id}
                  className={`pu-tab ${tab === x.id ? "active" : ""}`}
                  onClick={() => {
                    setTab(x.id);
                    setQuery("");
                  }}
                >
                  <Icon size={16} />
                  {x.label}
                </button>
              );
            })}
          </div>

          <div className="pu-hint">
            <Info size={16} />
            <p>{activeTab.help}</p>
          </div>
        </>
      )}

      {!req && tab === "requests" && (
        <>
          <Funnel counts={counts} values={values} active={stageFilter} onSelect={setStageFilter} />

          {suggestions.length > 0 && (
            <section className="sug">
              <span className="sug-ico">
                <BellRing size={22} />
              </span>
              <div className="sug-main">
                <strong>Inventory says these items are running low</strong>
                <small>Create a purchase request in one click.</small>
                <ul className="sug-list">
                  {suggestions.map(({ item, st, qty }) => (
                    <li key={item.id}>
                      <span>
                        <b>{item.name}</b>
                        <em>
                          {num(st.available)} {item.uom} left, reorder at {num(item.reorder)}
                        </em>
                      </span>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => createFromSuggestion(item, qty)}>
                        <Plus size={14} />
                        Request {num(qty)} {item.uom}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          <div className="pu-toolbar">
            <label className="pu-search">
              <Search size={16} />
              <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search request, item, PO or supplier..." />
            </label>
            <div className="pu-right">
              {stageFilter && (
                <button type="button" className="pu-clear" onClick={() => setStageFilter("")}>
                  Showing {stageFilter} only. Clear
                </button>
              )}
              <span className="pu-count">
                {visible.length} of {p.requests.length} requests
              </span>
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="pu-empty">
              <p>No purchase requests match.</p>
              <button type="button" className="btn btn-primary" onClick={openNewRequest}>
                <Plus size={16} />
                New request
              </button>
            </div>
          ) : (
            <div className="trk-list">
              {visible.map((r) => (
                <TrackerRow key={r.id} req={r} onOpen={() => setOpenId(r.id)} />
              ))}
            </div>
          )}
        </>
      )}

      {!req && tab === "suppliers" && (
        <>
          <div className="pu-toolbar">
            <label className="pu-search">
              <Search size={16} />
              <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search suppliers..." />
            </label>
            <button type="button" className="btn btn-primary" onClick={openNewSupplier}>
              <Plus size={16} />
              New supplier
            </button>
          </div>

          {visibleSuppliers.length === 0 ? (
            <div className="pu-empty">
              <p>No suppliers match.</p>
            </div>
          ) : (
            <div className="rc-grid">
              {visibleSuppliers.map((s) => {
                const st = supplierStats(s.name, p.requests);
                return (
                  <RecordCard
                    key={s.id}
                    color="cyan"
                    icon={Building2}
                    title={s.name}
                    subtitle={`${s.id} - ${s.city || "No city"}`}
                    pill={st.onTimePct === null ? "New" : `${st.onTimePct}% on time`}
                    fields={[
                      { icon: UserRound, label: "Contact", value: s.contact },
                      { icon: Phone, label: "Phone", value: s.phone || "-" },
                      { icon: MapPin, label: "City", value: s.city || "-" },
                      { icon: Package, label: "Supplies", value: s.supplies || "-" },
                      { icon: ClipboardList, label: "Orders placed", value: `${st.orders} (${st.quotes} quotes given)` },
                      { icon: IndianRupee, label: "Total spend", value: money(st.spend) },
                    ]}
                    progress={{
                      value: st.onTimePct === null ? 0 : st.onTimePct,
                      label: st.onTimePct === null ? "No finished deliveries yet" : `Delivered on time (${st.deliveries} deliveries)`,
                    }}
                    onEdit={() => setModal({ type: "supplier", mode: "edit", values: s })}
                    onDelete={() => askDeleteSupplier(s)}
                  />
                );
              })}
            </div>
          )}
        </>
      )}

      {req && <CaseFile key={req.id} req={req} stock={stockFor(req)} api={api} />}

      <RequestFormModal form={at("request")} items={inv.items} onSubmit={saveRequest} onClose={closeModal} />
      <QuoteFormModal form={at("quote")} suppliers={p.suppliers} onSubmit={saveQuote} onClose={closeModal} />
      <PoFormModal form={at("po")} onSubmit={savePo} onClose={closeModal} />
      <RejectModal form={at("reject")} onSubmit={doReject} onClose={closeModal} />
      <DeliveryModal form={at("delivery")} onSubmit={saveDelivery} onClose={closeModal} />
      <InvoiceModal form={at("invoice")} onSubmit={doSaveInvoice} onClose={closeModal} />
      <PaymentModal form={at("pay")} onSubmit={doPay} onClose={closeModal} />
      <SupplierFormModal form={at("supplier")} onSubmit={saveSupplier} onClose={closeModal} />
      <AskModal ask={at("ask")} onClose={closeModal} />

      <GrnWizard
        open={Boolean(grnReq)}
        items={inv.items}
        usage={usage}
        presetBin=""
        presetItem={grnReq ? grnReq.itemId : ""}
        presetSupplier={grnReq ? grnReq.po.supplier : ""}
        presetPo={grnReq ? grnReq.po.id : ""}
        presetQty={grnReq ? Math.max(0, grnReq.po.qty - receivedQty(grnReq)) : 0}
        onSubmit={doGrn}
        onClose={closeModal}
      />

      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}