import { useCallback, useState } from "react";
import { Landmark, RotateCcw, ArrowRight, ArrowLeft } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useFinance from "../../hooks/useFinance";
import { formatINR } from "../../data/dashboardData";
import { banks, customers, suppliers, approvers, net, docBalance, daysLate, GST_RATE } from "../../data/financeData";
import { addInvoice, addBill, approveBill, receive, pay, transfer } from "../../data/financeActions";
import AllocateModal from "./AllocateModal";
import MoneyIn from "./MoneyIn";
import MoneyOut from "./MoneyOut";
import CashBank from "./CashBank";
import Books from "./Books";
import "./Finance.css";

const NO_MODAL = {};
const money = (v) => formatINR(Math.round(Number(v) || 0));
const tabs = [
  { id: "in", label: "Money in" },
  { id: "out", label: "Money out" },
  { id: "bank", label: "Cash and bank" },
  { id: "books", label: "Books and reports" },
];

export default function Finance() {
  const [s, setS, resetS] = useFinance();
  const [tab, setTab] = useState("in");
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  const m = modal || NO_MODAL; // never null, so handlers can read m.type safely
  const at = (type) => (m.type === type ? modal : null);
  const say = (text, kind = "ok") => setToast({ text, kind, id: Date.now() });
  const clearToast = useCallback(() => setToast(null), []);
  const closeModal = () => setModal(null);

  /* ----- the money position ----- */
  const cash = banks.reduce((t, b) => t + net(s.journal, b.code), 0);
  const owed = s.invoices.filter((d) => docBalance(d) > 0);
  const owing = s.bills.filter((d) => docBalance(d) > 0);
  const ar = owed.reduce((t, d) => t + docBalance(d), 0);
  const ap = owing.reduce((t, d) => t + docBalance(d), 0);
  const arLate = owed.filter((d) => daysLate(d) > 0).reduce((t, d) => t + docBalance(d), 0);
  const apLate = owing.filter((d) => daysLate(d) > 0).reduce((t, d) => t + docBalance(d), 0);
  const position = cash + ar - ap;

  const bankCode = (name) => (banks.find((b) => b.name === name) || {}).code;

  // The bill being approved is looked up fresh, so it can never be undefined inside the modal
  const approveBillDoc = m.type === "approve" ? s.bills.find((b) => b.id === m.billId) : null;

  /* ----- actions ----- */
  const saveInvoice = (d) => {
    const base = Number(d.base);
    if (!(base > 0)) return say("The amount must be more than 0.", "warn");
    const next = addInvoice(s, { customer: d.customer, base, terms: Number(d.terms) });
    const inv = next.invoices.find((i) => !s.invoices.some((o) => o.id === i.id));
    if (!inv) return say("Could not create the invoice. Please try again.", "warn");
    setS(next);
    say(`${inv.id} created for ${money(inv.total)} including GST.`);
    closeModal();
  };

  const saveBill = (d) => {
    const base = Number(d.base);
    if (!(base > 0)) return say("The amount must be more than 0.", "warn");
    const next = addBill(s, { supplier: d.supplier, billNo: d.billNo, base, terms: Number(d.terms) });
    const bill = next.bills.find((b) => !s.bills.some((o) => o.id === b.id));
    if (!bill) return say("Could not record the bill. Please try again.", "warn");
    setS(next);
    say(`${bill.id} recorded. It needs approval before it can be paid.`);
    closeModal();
  };

  const saveApproval = (d) => {
    const id = m.billId;
    if (!id) return closeModal();
    setS((x) => approveBill(x, id, d.who));
    say(`${id} approved. You can pay it now.`);
    closeModal();
  };

  const saveReceipt = (d) => {
    setS((x) => receive(x, { customer: d.party, amount: d.amount, mode: d.mode, bank: d.bank, ref: d.ref, alloc: d.alloc }));
    const adv = d.amount - d.alloc.reduce((t, a) => t + a.amount, 0);
    say(`${money(d.amount)} received from ${d.party}.${adv > 0 ? ` ${money(adv)} kept as an advance.` : ""}`);
    closeModal();
  };

  const savePayment = (d) => {
    if (d.amount > net(s.journal, d.bank)) return say("There is not enough money in that account.", "warn");
    setS((x) => pay(x, { supplier: d.party, amount: d.amount, mode: d.mode, bank: d.bank, ref: d.ref, alloc: d.alloc }));
    say(`${money(d.amount)} paid to ${d.party}.`);
    closeModal();
  };

  const saveTransfer = (d) => {
    const from = bankCode(d.from);
    const to = bankCode(d.to);
    const amount = Number(d.amount);
    if (from === to) return say("Choose two different accounts.", "warn");
    if (!(amount > 0)) return say("The amount must be more than 0.", "warn");
    if (amount > net(s.journal, from)) return say(`${d.from} does not have ${money(amount)}.`, "warn");
    setS((x) => transfer(x, { from, to, amount }));
    say(`${money(amount)} moved from ${d.from} to ${d.to}.`);
    closeModal();
  };

  const askReset = () =>
    setModal({
      type: "ask",
      title: "Reset demo data?",
      message: "Everything you added or changed on this page will be replaced by the starting data.",
      label: "Yes, reset",
      run: () => {
        resetS();
        closeModal();
        say("Demo data restored.");
      },
    });

  const bankNames = banks.map((b) => b.name);

  return (
    <div className="fn">
      <PageHeader icon={Landmark} title="Accounts and Finance" description="Money in, money out, cash and bank, and the books that sit underneath. Every action posts balanced accounting entries.">
        <button type="button" className="btn btn-ghost" onClick={askReset}><RotateCcw size={15} />Reset demo data</button>
      </PageHeader>

      {/* Where the money stands */}
      <section className="fn-pos">
        <button type="button" className="fn-tile in" onClick={() => setTab("in")}>
          <small>Customers owe us</small>
          <b>{money(ar)}</b>
          <span className={arLate ? "bad" : ""}>{arLate ? `${money(arLate)} is overdue` : "Nothing overdue"}</span>
        </button>
        <ArrowRight className="fn-arrow" size={22} />
        <button type="button" className="fn-tile mid" onClick={() => setTab("bank")}>
          <small>In bank and cash</small>
          <b>{money(cash)}</b>
          <span>{banks.length} accounts</span>
        </button>
        <ArrowLeft className="fn-arrow" size={22} />
        <button type="button" className="fn-tile out" onClick={() => setTab("out")}>
          <small>We owe suppliers</small>
          <b>{money(ap)}</b>
          <span className={apLate ? "bad" : ""}>{apLate ? `${money(apLate)} is overdue` : "Nothing overdue"}</span>
        </button>
        <div className={`fn-net ${position >= 0 ? "ok" : "bad"}`}>
          <small>Net position</small>
          <b>{money(position)}</b>
          <span>cash + owed to us - owed by us</span>
        </div>
      </section>

      <div className="fn-tabs" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={`fn-tab ${tab === t.id ? "on" : ""}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {tab === "in" && <MoneyIn s={s} onReceive={(id) => setModal({ type: "receive", preset: id })} onInvoice={() => setModal({ type: "invoice" })} />}
      {tab === "out" && (
        <MoneyOut
          s={s}
          onApprove={(bill) => setModal({ type: "approve", billId: typeof bill === "string" ? bill : bill?.id })}
          onPay={(id) => setModal({ type: "pay", preset: id })}
          onBill={() => setModal({ type: "bill" })}
        />
      )}
      {tab === "bank" && <CashBank s={s} setS={setS} onTransfer={() => setModal({ type: "transfer" })} />}
      {tab === "books" && <Books s={s} />}

      {at("receive") && <AllocateModal mode="in" parties={customers.map((c) => c.name)} docs={s.invoices} preset={m.preset} onSubmit={saveReceipt} onClose={closeModal} />}
      {at("pay") && <AllocateModal mode="out" parties={suppliers} docs={s.bills.filter((b) => b.approvedBy)} preset={m.preset} onSubmit={savePayment} onClose={closeModal} />}

      {at("invoice") && (
        <Modal open title="New sales invoice" subtitle={`GST at ${GST_RATE * 100}% is added to the amount. Confirm the rate with your accountant.`} onClose={closeModal}>
          <RecordForm key="inv" fields={[
            { name: "customer", label: "Customer", type: "select", required: true, wide: true, options: customers.map((c) => c.name) },
            { name: "base", label: "Amount before tax (₹)", type: "number", required: true },
            { name: "terms", label: "Payment terms (days)", type: "number", required: true },
          ]} initial={{ customer: "", base: "", terms: 30 }} submitLabel="Create invoice" onSubmit={saveInvoice} onCancel={closeModal} />
        </Modal>
      )}

      {at("bill") && (
        <Modal open title="Record supplier bill" subtitle="It must be approved before it can be paid." onClose={closeModal}>
          <RecordForm key="bill" fields={[
            { name: "supplier", label: "Supplier", type: "select", required: true, wide: true, options: suppliers },
            { name: "billNo", label: "Supplier's bill number", type: "text", required: true },
            { name: "base", label: "Amount before tax (₹)", type: "number", required: true },
            { name: "terms", label: "Payment terms (days)", type: "number", required: true },
          ]} initial={{ supplier: "", billNo: "", base: "", terms: 30 }} submitLabel="Record bill" onSubmit={saveBill} onCancel={closeModal} />
        </Modal>
      )}

      {approveBillDoc && (
        <Modal open title="Approve bill" subtitle={`${approveBillDoc.supplier}, ${approveBillDoc.billNo}, ${money(approveBillDoc.total)}`} onClose={closeModal}>
          <RecordForm key={approveBillDoc.id} fields={[{ name: "who", label: "Approved by", type: "select", required: true, wide: true, options: approvers }]} initial={{ who: "" }} submitLabel="Approve" onSubmit={saveApproval} onCancel={closeModal} />
        </Modal>
      )}

      {at("transfer") && (
        <Modal open title="Transfer between accounts" subtitle="For example, withdraw cash from the bank." onClose={closeModal}>
          <RecordForm key="tr" fields={[
            { name: "from", label: "From", type: "select", required: true, options: bankNames },
            { name: "to", label: "To", type: "select", required: true, options: bankNames },
            { name: "amount", label: "Amount (₹)", type: "number", required: true, wide: true },
          ]} initial={{ from: "", to: "", amount: "" }} submitLabel="Transfer" onSubmit={saveTransfer} onCancel={closeModal} />
        </Modal>
      )}

      {at("ask") && <ConfirmDialog open title={m.title} message={m.message} confirmLabel={m.label} onConfirm={m.run} onCancel={closeModal} />}
      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}