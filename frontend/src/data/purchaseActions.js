import { addDays, todayISO } from "../utils/dates";
import { approvalLevels, freshChain, poTotals, padNo } from "./purchaseData";

const uid = () => Math.random().toString(36).slice(2, 7);
const inr = (v) => `₹${Number(v).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const note = (r, text, at) => ({
  ...r,
  history: [{ id: `${at}${uid()}`, at, text }, ...(r.history || [])].slice(0, 80),
});

const mapReq = (state, id, fn) => ({
  ...state,
  requests: state.requests.map((r) => (r.id === id ? fn(r) : r)),
});

/* ---------- Requests ---------- */
export const createRequest = (state, req, at) => ({
  ...state,
  requests: [note(req, `Request created: ${String(req.reason).toLowerCase()}`, at), ...state.requests],
});

export const updateRequest = (state, id, patch, at) =>
  mapReq(state, id, (r) => note({ ...r, ...patch }, "Request details edited", at));

export const deleteRequest = (state, id) => ({
  ...state,
  requests: state.requests.filter((r) => r.id !== id),
});

export const startQuotes = (state, id, at) =>
  mapReq(state, id, (r) =>
    r.stage !== "Request" ? r : note({ ...r, stage: "Quotes" }, "Sent to suppliers for quotes", at)
  );

/* ---------- Quotes ---------- */
export const addQuote = (state, id, quote, at) =>
  mapReq(state, id, (r) =>
    note({ ...r, quotes: [...r.quotes, quote] }, `Quote added: ${quote.supplier}`, at)
  );

export const updateQuote = (state, id, quoteId, patch, at) =>
  mapReq(state, id, (r) =>
    note(
      { ...r, quotes: r.quotes.map((q) => (q.id === quoteId ? { ...q, ...patch } : q)) },
      `Quote edited: ${patch.supplier || ""}`,
      at
    )
  );

export const deleteQuote = (state, id, quoteId, at) =>
  mapReq(state, id, (r) => {
    const gone = r.quotes.find((q) => q.id === quoteId);
    return note(
      {
        ...r,
        quotes: r.quotes.filter((q) => q.id !== quoteId),
        selectedQuoteId: r.selectedQuoteId === quoteId ? "" : r.selectedQuoteId,
      },
      `Quote removed: ${gone ? gone.supplier : ""}`,
      at
    );
  });

export const selectQuote = (state, id, quoteId, at) =>
  mapReq(state, id, (r) => {
    const q = r.quotes.find((x) => x.id === quoteId);
    return q ? note({ ...r, selectedQuoteId: quoteId }, `Selected the quote from ${q.supplier}`, at) : r;
  });

/* ---------- Purchase order and approval ---------- */
export function createPo(state, id, at) {
  const r = state.requests.find((x) => x.id === id);
  if (!r) return state;
  const q = r.quotes.find((x) => x.id === r.selectedQuoteId);
  if (!q) return state;

  const poNo = state.seq.po + 1;
  const po = {
    id: `PO-2026-${padNo(poNo, 4)}`,
    date: todayISO(),
    supplier: q.supplier,
    qty: r.qty,
    rate: q.rate,
    taxPct: q.taxPct,
    freight: q.freight,
    deliveryDate: addDays(todayISO(), Number(q.deliveryDays) || 0),
    paymentDays: Number(q.creditDays) || 0,
    sentOn: "",
  };
  const total = poTotals(po).total;

  return {
    ...mapReq(state, id, (x) =>
      note(
        { ...x, stage: "Approval", po, approval: freshChain(total) },
        `${po.id} drafted for ${po.supplier}, needs ${approvalLevels(total).length} approval(s)`,
        at
      )
    ),
    seq: { ...state.seq, po: poNo },
  };
}

// Editing the order restarts the approval chain (only allowed before anyone approves)
export const editPo = (state, id, patch, at) =>
  mapReq(state, id, (r) => {
    if (!r.po) return r;
    const po = { ...r.po, ...patch };
    return note({ ...r, po, approval: freshChain(poTotals(po).total) }, `${po.id} edited`, at);
  });

export const approveNext = (state, id, at) =>
  mapReq(state, id, (r) => {
    const i = r.approval.findIndex((a) => a.status === "Pending");
    if (i < 0 || !r.po) return r;
    const chain = r.approval.map((a, k) => (k === i ? { ...a, status: "Approved", at } : a));
    return note({ ...r, approval: chain }, `${r.approval[i].role} approved ${r.po.id}`, at);
  });

export const rejectApproval = (state, id, reason, at) =>
  mapReq(state, id, (r) => {
    if (!r.po) return r;
    const pending = r.approval.find((a) => a.status === "Pending");
    const role = pending ? pending.role : "Management";
    return note(
      { ...r, stage: "Quotes", po: null, approval: [], selectedQuoteId: "" },
      `${role} rejected ${r.po.id}: ${reason}. Back to quotes`,
      at
    );
  });

export const sendPo = (state, id, at) =>
  mapReq(state, id, (r) => {
    if (!r.po || r.approval.length === 0 || !r.approval.every((a) => a.status === "Approved")) return r;
    return note(
      { ...r, stage: "Delivery", po: { ...r.po, sentOn: todayISO() } },
      `${r.po.id} sent to ${r.po.supplier}`,
      at
    );
  });

/* ---------- Delivery ---------- */
export const addReceipt = (state, id, receipt, at) =>
  mapReq(state, id, (r) =>
    note(
      { ...r, receipts: [...r.receipts, receipt] },
      receipt.qty > 0
        ? `Received ${Number(receipt.qty).toLocaleString("en-IN")} ${r.uom} (${receipt.ref})`
        : `Delivery rejected (${receipt.ref})`,
      at
    )
  );

export const deleteReceipt = (state, id, receiptId, at) =>
  mapReq(state, id, (r) =>
    note({ ...r, receipts: r.receipts.filter((x) => x.id !== receiptId) }, "Delivery record removed", at)
  );

export const completeDelivery = (state, id, at) =>
  mapReq(state, id, (r) =>
    r.stage !== "Delivery" ? r : note({ ...r, stage: "Invoice" }, "Delivery finished", at)
  );

/* ---------- Invoice and payment ---------- */
export const saveInvoice = (state, id, invoice, at) =>
  mapReq(state, id, (r) =>
    note({ ...r, invoice }, `Invoice ${invoice.no} entered for ${inr(invoice.amount)}`, at)
  );

export const recordPayment = (state, id, payment, at) =>
  mapReq(state, id, (r) =>
    note({ ...r, stage: "Paid", payment }, `Payment recorded: ${payment.mode} ${payment.ref}`, at)
  );

/* ---------- Suppliers ---------- */
export const createSupplier = (state, supplier) => ({
  ...state,
  suppliers: [supplier, ...state.suppliers],
});

export function updateSupplier(state, id, patch) {
  const old = state.suppliers.find((s) => s.id === id);
  const renamed = old && patch.name && patch.name !== old.name;
  const requests = renamed
    ? state.requests.map((r) => ({
        ...r,
        quotes: r.quotes.map((q) => (q.supplier === old.name ? { ...q, supplier: patch.name } : q)),
        po: r.po && r.po.supplier === old.name ? { ...r.po, supplier: patch.name } : r.po,
      }))
    : state.requests;
  return {
    ...state,
    requests,
    suppliers: state.suppliers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
  };
}

export const deleteSupplier = (state, id) => ({
  ...state,
  suppliers: state.suppliers.filter((s) => s.id !== id),
});