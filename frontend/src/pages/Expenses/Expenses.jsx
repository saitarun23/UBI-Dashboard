import { useCallback, useState } from "react";
import { Receipt, RotateCcw, ArrowRight } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useExpenses from "../../hooks/useExpenses";
import { addDays, todayISO, diffDays } from "../../utils/dates";
import { formatINR } from "../../data/dashboardData";
import { banks } from "../../data/financeData";
import { balanceOf, postExpense } from "../../data/financeLink";
import { monthName, shiftMonth } from "../../data/hrData";
import {
  groups, categories, approvers, managers, financeApprovers, payModes, rentKinds, GAS_REORDER,
  spendByGroup, gasStock, needsApproval, canPay, daysLate, isUnpaid, nextExpenseId, nextSimple, monthKey,
} from "../../data/expenseData";
import { addExpense, patchExpense, addReading, addGasEntry, addAgreement, rentBill, gasBill, acctFor } from "../../data/expenseActions";
import Donut from "./Donut";
import Register from "./Register";
import Power from "./Power";
import Gas from "./Gas";
import Rent from "./Rent";
import "./Expenses.css";

const NO_MODAL = {};
const money = (v) => formatINR(Math.round(Number(v) || 0));
const catNames = categories.map((c) => c.name);
const tabs = [
  { id: "overview", label: "Overview" },
  { id: "register", label: "Expense register" },
  { id: "power", label: "Electricity" },
  { id: "gas", label: "Commercial gas" },
  { id: "rent", label: "Rent" },
];

// Child components may hand back a whole record or just its id; accept both
const idOf = (v) => (typeof v === "string" ? v : v && v.id);
// Drop empty entries so no code below ever reads .id of undefined
const clean = (list) => (Array.isArray(list) ? list.filter(Boolean) : []);

// Which person approves at each stage, and what the stage becomes
const APPROVE = {
  Requested: { title: "Approve expense", field: "Approved by", options: approvers, next: "Approved", key: "approvedBy" },
  Submitted: { title: "Manager approval", field: "Approved by (manager)", options: managers, next: "Manager approved", key: "approvedBy" },
  "Manager approved": { title: "Finance approval", field: "Approved by (finance)", options: financeApprovers, next: "Finance approved", key: "financeBy" },
};

export default function Expenses() {
  const [raw, setS, resetS] = useExpenses();
  const [tab, setTab] = useState("overview");
  const [filter, setFilter] = useState("Needs action");
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  // A cleaned view of the state, used for everything that is read on screen
  const s = {
    ...raw,
    expenses: clean(raw.expenses),
    agreements: clean(raw.agreements),
    readings: clean(raw.readings),
    gas: clean(raw.gas),
  };

  const m = modal || NO_MODAL; // never null, so handlers can read m.type safely
  const at = (type) => (m.type === type ? modal : null);
  const say = (text, kind = "ok") => setToast((t) => ({ text, kind, id: (t ? t.id : 0) + 1 }));
  const clearToast = useCallback(() => setToast(null), []);
  const closeModal = () => setModal(null);

  const today = todayISO();
  const month = monthKey(today);
  const stock = gasStock(s.gas);
  const lastReading = s.readings.slice().sort((a, b) => (a.month < b.month ? -1 : 1)).at(-1);

  // The expense inside the approve or pay modal is looked up fresh, so it can never be undefined
  const modalExp = m.type === "approve" || m.type === "pay" ? s.expenses.find((e) => e.id === m.eid) || null : null;
  const approveCfg = modalExp ? APPROVE[modalExp.stage] : null;

  /* ----- the last 30 days against the 30 days before ----- */
  const now30 = spendByGroup(s.expenses, addDays(today, -29), today);
  const before30 = spendByGroup(s.expenses, addDays(today, -59), addDays(today, -30));
  const total = Object.values(now30).reduce((t, v) => t + v, 0);
  const totalBefore = Object.values(before30).reduce((t, v) => t + v, 0);
  const change = totalBefore ? ((total - totalBefore) / totalBefore) * 100 : 0;

  /* ----- what needs attention ----- */
  const waiting = s.expenses.filter(needsApproval);
  const payable = s.expenses.filter(canPay);
  const overdue = s.expenses.filter((e) => isUnpaid(e) && daysLate(e) > 0);
  const unraised = s.agreements.filter((a) => !s.expenses.some((e) => e.rentId === a.id && e.forMonth === month));
  const ending = s.agreements.filter((a) => diffDays(a.end, today) <= 90);
  const prevMonth = shiftMonth(month, -1);
  const noPower = !lastReading || lastReading.month < prevMonth;

  const items = [
    ...(overdue.length ? [{ key: "od", tone: "red", text: `${overdue.length} bill${overdue.length === 1 ? " is" : "s are"} overdue, ${money(overdue.reduce((t, e) => t + e.amount, 0))}`, go: () => { setTab("register"); setFilter("Unpaid"); } }] : []),
    ...(waiting.length ? [{ key: "wa", tone: "amber", text: `${waiting.length} expense${waiting.length === 1 ? "" : "s"} waiting for approval`, go: () => { setTab("register"); setFilter("Needs action"); } }] : []),
    ...(payable.length ? [{ key: "pa", tone: "blue", text: `${payable.length} approved, waiting for payment, ${money(payable.reduce((t, e) => t + e.amount, 0))}`, go: () => { setTab("register"); setFilter("Needs action"); } }] : []),
    ...unraised.map((a) => ({ key: a.id, tone: "amber", text: `Rent for ${a.location} (${monthName(month)}) is not raised yet`, go: () => setTab("rent") })),
    ...(stock < GAS_REORDER ? [{ key: "gas", tone: "red", text: `Only ${stock} gas cylinders left. Order more`, go: () => setTab("gas") }] : []),
    ...(noPower ? [{ key: "pw", tone: "amber", text: `Electricity bill for ${monthName(prevMonth)} is not entered`, go: () => setTab("power") }] : []),
    ...ending.map((a) => ({ key: `${a.id}e`, tone: "amber", text: `${a.location}: agreement ends in ${Math.max(0, diffDays(a.end, today))} days`, go: () => setTab("rent") })),
  ];

  /* ----- add an expense or a staff claim ----- */
  const openExpense = () => setModal({ type: "expense" });
  const openClaim = () => setModal({ type: "claim" });

  const saveExpense = (d) => {
    const amount = Number(d.amount);
    const tax = Number(d.tax) || 0;
    if (!(amount > 0)) return say("The amount must be more than 0.", "warn");
    if (tax < 0 || tax > amount) return say("Tax cannot be more than the bill amount.", "warn");
    const e = { category: d.category, vendor: d.vendor, billNo: d.billNo, date: today, due: addDays(today, Number(d.days)), amount, tax, stage: "Requested", requestedBy: d.by, note: d.note };
    setS((x) => addExpense(x, e));
    say("Expense added. It is waiting for approval.");
    setTab("register");
    setFilter("Needs action");
    closeModal();
  };

  const saveClaim = (d) => {
    const amount = Number(d.amount);
    if (!(amount > 0)) return say("The amount must be more than 0.", "warn");
    setS((x) => addExpense(x, { category: d.category, vendor: d.who, billNo: "Claim", date: today, due: addDays(today, 7), amount, stage: "Submitted", source: "claim", requestedBy: d.who, note: d.note }));
    say("Claim submitted. It goes to the manager first.");
    setTab("register");
    setFilter("Claims");
    closeModal();
  };

  /* ----- approve, reject, pay ----- */
  const openApprove = (v) => {
    const id = idOf(v);
    if (id) setModal({ type: "approve", eid: id });
  };

  const saveApprove = (d) => {
    if (!modalExp || !approveCfg) return closeModal();
    const id = modalExp.id;
    setS((x) => patchExpense(x, id, { stage: approveCfg.next, [approveCfg.key]: d.who }));
    say(`${id} is now ${approveCfg.next.toLowerCase()}.`);
    closeModal();
  };

  const askReject = (v) => {
    const e = s.expenses.find((x) => x.id === idOf(v));
    if (!e) return;
    setModal({
      type: "ask", title: "Reject this expense?", message: `${e.id}, ${e.category}, ${money(e.amount)} will be marked as rejected and will not be paid.`, label: "Yes, reject",
      run: () => { setS((x) => patchExpense(x, e.id, { stage: "Rejected" })); closeModal(); say(`${e.id} rejected.`, "delete"); },
    });
  };

  const openPay = (v) => {
    const id = idOf(v);
    if (!id) return;
    setModal({ type: "pay", eid: id, options: banks.map((b) => `${b.name} (${money(balanceOf(b.code))})`) });
  };

  const savePay = (d) => {
    const e = modalExp;
    if (!e) return closeModal();
    const bank = banks.find((b) => d.bank.startsWith(b.name));
    if (!bank) return say("Choose where the money comes from.", "warn");
    if (e.amount > balanceOf(bank.code)) return say(`${bank.name} does not have ${money(e.amount)}.`, "warn");
    // This writes to the Finance books, so it happens here and not inside the state update
    const jv = postExpense({ date: today, acct: acctFor(e.category), amount: e.amount, tax: e.tax, bank: bank.code, memo: `${e.category}: ${e.vendor}${e.billNo ? `, ${e.billNo}` : ""}` });
    setS((x) => patchExpense(x, e.id, { stage: "Paid", paidOn: today, bank: bank.code, jv, note: e.note }));
    say(`${e.id} paid. Posted to Finance as ${jv}.`);
    closeModal();
  };

  /* ----- electricity ----- */
  const openReading = () => {
    const month2 = lastReading ? shiftMonth(lastReading.month, 1) : month;
    if (month2 > month) return say(`The ${monthName(month2)} reading can be entered once that month starts.`, "warn");
    setModal({ type: "reading", month: month2, prev: lastReading ? lastReading.curr : 0 });
  };

  const saveReading = (d) => {
    const curr = Number(d.curr);
    const amount = Number(d.amount);
    if (!(curr > m.prev)) return say(`The current reading must be more than the last one (${m.prev.toLocaleString("en-IN")}).`, "warn");
    if (!(amount > 0)) return say("Enter the bill amount.", "warn");
    const id = nextExpenseId(s.expenses);
    const exp = { id, category: "Electricity", vendor: "State Power Distribution", billNo: d.billNo, date: today, due: addDays(today, Number(d.days)), amount, stage: "Requested", requestedBy: "Accounts", source: "power", forMonth: m.month };
    const rd = { id: nextSimple(s.readings, "RD"), month: m.month, prev: m.prev, curr, units: curr - m.prev, amount, billNo: d.billNo, expenseId: id };
    setS((x) => addExpense(addReading(x, rd), exp));
    say(`${monthName(m.month)}: ${(curr - m.prev).toLocaleString("en-IN")} units, ₹${(amount / (curr - m.prev)).toFixed(2)} a unit. Sent for approval.`);
    closeModal();
  };

  /* ----- gas ----- */
  const saveBuy = (d) => {
    const qty = Number(d.qty);
    const rate = Number(d.rate);
    if (!(qty > 0) || !(rate > 0)) return say("Cylinders and rate must be more than 0.", "warn");
    setS((x) => addExpense(addGasEntry(x, { date: today, type: "Bought", qty, rate, supplier: d.supplier, note: "" }), gasBill(x, { supplier: d.supplier, qty, rate })));
    say(`${qty} cylinders received. The bill of ${money(qty * rate)} is waiting for approval.`);
    closeModal();
  };

  const saveUse = (d) => {
    const qty = Number(d.qty);
    if (!(qty > 0)) return say("Cylinders used must be more than 0.", "warn");
    if (qty > stock) return say(`Only ${stock} cylinders are in stock.`, "warn");
    setS((x) => addGasEntry(x, { date: today, type: "Used", qty, rate: 0, supplier: "", note: d.where }));
    say(`${qty} cylinders recorded as used.`);
    closeModal();
  };

  /* ----- rent ----- */
  const raiseRent = (ag) => {
    if (!ag) return;
    setS((x) => addExpense(x, rentBill(x, ag, month)));
    say(`Rent for ${ag.location} raised. It is waiting for approval.`);
  };

  const saveAgreement = (d) => {
    const monthly = Number(d.monthly);
    const months = Number(d.months);
    const dueDay = Number(d.dueDay);
    if (!(monthly > 0) || !(months > 0)) return say("Rent and agreement length must be more than 0.", "warn");
    if (!(dueDay >= 1 && dueDay <= 28)) return say("Due day must be between 1 and 28.", "warn");
    setS((x) => addAgreement(x, { kind: d.kind, location: d.location, landlord: d.landlord, no: d.no, monthly, deposit: Number(d.deposit) || 0, start: today, end: addDays(today, months * 30), dueDay }));
    say("Agreement added.");
    closeModal();
  };

  const askReset = () =>
    setModal({
      type: "ask", title: "Reset demo data?", message: "Everything you added or changed on this page will be replaced by the starting data. Entries already posted to Finance stay there.", label: "Yes, reset",
      run: () => { resetS(); closeModal(); say("Demo data restored."); },
    });

  return (
    <div className="ex">
      <PageHeader icon={Receipt} title="Expenses and Utilities" description="Power, gas, rent and every other cost: request it, approve it, pay it, and see it land in the books.">
        <button type="button" className="btn btn-ghost" onClick={askReset}><RotateCcw size={15} />Reset demo data</button>
      </PageHeader>

      <div className="ex-tabs" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={`ex-tab ${tab === t.id ? "on" : ""}`} onClick={() => setTab(t.id)}>
            {t.label}
            {t.id === "register" && waiting.length + payable.length > 0 && <em>{waiting.length + payable.length}</em>}
          </button>
        ))}
      </div>

      {/* ---------------- Overview ---------------- */}
      {tab === "overview" && (
        <div className="ex-over">
          <section className="ex-card ex-spend">
            <h3>Where the money went, last 30 days</h3>
            <div className="ex-spend-body">
              <Donut parts={groups.map((g) => ({ name: g.name, value: now30[g.name], color: g.color }))} total={money(total)} label="spent" />
              <ul className="ex-legend">
                {groups.map((g) => {
                  const v = now30[g.name];
                  const pct = (v / g.budget) * 100;
                  return (
                    <li key={g.name}>
                      <div><i style={{ background: g.color }} /><b>{g.name}</b><span className={pct > 100 ? "bad" : ""}>{money(v)} of {money(g.budget)}</span></div>
                      <span className="ex-bar"><i className={pct > 100 ? "over" : pct > 80 ? "warn" : ""} style={{ width: `${Math.min(100, pct)}%`, background: pct > 100 ? undefined : g.color }} /></span>
                    </li>
                  );
                })}
              </ul>
            </div>
            <p className="ex-vs">The 30 days before: <b>{money(totalBefore)}</b>. <span className={change > 0 ? "bad" : "ok"}>{change > 0 ? "Up" : "Down"} {Math.abs(change).toFixed(0)}%.</span></p>
          </section>

          <section className="ex-card">
            <h3>Needs your attention <em className="ex-count">{items.length}</em></h3>
            {items.length === 0 ? (
              <p className="ex-none">Everything is up to date.</p>
            ) : (
              <ul className="ex-att">
                {items.map((i) => (
                  <li key={i.key} className={i.tone}>
                    <span>{i.text}</span>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={i.go}>Open<ArrowRight size={13} /></button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {tab === "register" && <Register expenses={s.expenses} filter={filter} setFilter={setFilter} onAdd={openExpense} onClaim={openClaim} onApprove={openApprove} onReject={askReject} onPay={openPay} />}
      {tab === "power" && <Power s={s} onReading={openReading} />}
      {tab === "gas" && <Gas s={s} onBuy={() => setModal({ type: "buy" })} onUse={() => setModal({ type: "use" })} />}
      {tab === "rent" && <Rent s={s} onRaise={raiseRent} onAdd={() => setModal({ type: "agreement" })} />}

      {at("expense") && (
        <Modal open title="Add expense" subtitle="It waits for approval, then payment." onClose={closeModal}>
          <RecordForm key="ex" fields={[
            { name: "category", label: "Category", type: "select", required: true, wide: true, options: catNames },
            { name: "vendor", label: "Paid to (vendor)", type: "text", required: true },
            { name: "billNo", label: "Bill number", type: "text" },
            { name: "amount", label: "Bill total (₹)", type: "number", required: true },
            { name: "tax", label: "Tax inside the total (₹)", type: "number" },
            { name: "days", label: "Due in (days)", type: "number", required: true },
            { name: "by", label: "Requested by", type: "text", required: true },
            { name: "note", label: "Note (optional)", type: "text", wide: true },
          ]} initial={{ category: "", vendor: "", billNo: "", amount: "", tax: 0, days: 15, by: "", note: "" }} submitLabel="Add expense" onSubmit={saveExpense} onCancel={closeModal} />
        </Modal>
      )}

      {at("claim") && (
        <Modal open title="Submit staff claim" subtitle="An employee paid for something for the business. It goes to the manager, then finance, then they are paid back." onClose={closeModal}>
          <RecordForm key="cl" fields={[
            { name: "who", label: "Employee", type: "text", required: true },
            { name: "category", label: "Type of expense", type: "select", required: true, options: catNames },
            { name: "amount", label: "Amount (₹)", type: "number", required: true },
            { name: "note", label: "What was it for?", type: "text", required: true, wide: true },
          ]} initial={{ who: "", category: "", amount: "", note: "" }} submitLabel="Submit claim" onSubmit={saveClaim} onCancel={closeModal} />
        </Modal>
      )}

      {at("approve") && modalExp && approveCfg && (
        <Modal open title={approveCfg.title} subtitle={`${modalExp.id}, ${modalExp.category}, ${modalExp.vendor}, ${money(modalExp.amount)}`} onClose={closeModal}>
          <RecordForm key={modalExp.id + modalExp.stage} fields={[{ name: "who", label: approveCfg.field, type: "select", required: true, wide: true, options: approveCfg.options }]} initial={{ who: "" }} submitLabel="Approve" onSubmit={saveApprove} onCancel={closeModal} />
        </Modal>
      )}

      {at("pay") && modalExp && (
        <Modal open title={modalExp.source === "claim" ? "Reimburse claim" : "Pay expense"} subtitle={`${modalExp.vendor}, ${money(modalExp.amount)}. This is posted to the Finance books.`} onClose={closeModal}>
          <RecordForm key={modalExp.id} fields={[
            { name: "bank", label: "Pay from (balance shown)", type: "select", required: true, wide: true, options: m.options },
            { name: "mode", label: "Payment mode", type: "select", options: payModes },
          ]} initial={{ bank: "", mode: payModes[0] }} submitLabel="Pay now" onSubmit={savePay} onCancel={closeModal} />
        </Modal>
      )}

      {at("reading") && (
        <Modal open title={`Electricity bill, ${monthName(m.month)}`} subtitle={`Last reading was ${m.prev.toLocaleString("en-IN")}.`} onClose={closeModal}>
          <RecordForm key="rd" fields={[
            { name: "curr", label: "Current meter reading", type: "number", required: true },
            { name: "amount", label: "Bill amount (₹)", type: "number", required: true },
            { name: "billNo", label: "Bill number", type: "text", required: true },
            { name: "days", label: "Due in (days)", type: "number", required: true },
          ]} initial={{ curr: "", amount: "", billNo: "", days: 10 }} submitLabel="Save bill" onSubmit={saveReading} onCancel={closeModal} />
        </Modal>
      )}

      {at("buy") && (
        <Modal open title="Receive gas cylinders" subtitle="The bill goes for approval." onClose={closeModal}>
          <RecordForm key="by" fields={[
            { name: "qty", label: "Cylinders received", type: "number", required: true },
            { name: "rate", label: "Price of one cylinder (₹)", type: "number", required: true },
            { name: "supplier", label: "Supplier", type: "text", required: true, wide: true },
          ]} initial={{ qty: "", rate: 1950, supplier: "Gas Agency" }} submitLabel="Receive" onSubmit={saveBuy} onCancel={closeModal} />
        </Modal>
      )}

      {at("use") && (
        <Modal open title="Record gas use" subtitle={`${stock} cylinders are in stock.`} onClose={closeModal}>
          <RecordForm key="us" fields={[
            { name: "qty", label: "Cylinders used", type: "number", required: true },
            { name: "where", label: "Used where", type: "text", required: true, placeholder: "e.g. Lamination dryer" },
          ]} initial={{ qty: "", where: "" }} submitLabel="Record use" onSubmit={saveUse} onCancel={closeModal} />
        </Modal>
      )}

      {at("agreement") && (
        <Modal open title="Add rental agreement" subtitle="Rent bills are raised from it each month." onClose={closeModal}>
          <RecordForm key="ag" fields={[
            { name: "kind", label: "Type", type: "select", options: rentKinds },
            { name: "location", label: "Location", type: "text", required: true },
            { name: "landlord", label: "Landlord", type: "text", required: true },
            { name: "no", label: "Agreement number", type: "text" },
            { name: "monthly", label: "Monthly rent (₹)", type: "number", required: true },
            { name: "deposit", label: "Deposit (₹)", type: "number" },
            { name: "months", label: "Agreement length (months)", type: "number", required: true },
            { name: "dueDay", label: "Rent due on day", type: "number", required: true },
          ]} initial={{ kind: "Factory", location: "", landlord: "", no: "", monthly: "", deposit: 0, months: 11, dueDay: 5 }} submitLabel="Add agreement" onSubmit={saveAgreement} onCancel={closeModal} />
        </Modal>
      )}

      {at("ask") && <ConfirmDialog open title={m.title} message={m.message} confirmLabel={m.label} onConfirm={m.run} onCancel={closeModal} />}
      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}