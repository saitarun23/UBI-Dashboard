import { useState } from "react";
import { Landmark, RotateCcw, Plus, CalendarClock } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useLoans from "../../hooks/useLoans";
import { todayISO, fmtShort } from "../../utils/dates";
import { formatINR } from "../../data/dashboardData";
import { banks } from "../../data/financeData";
import { balanceOf, postLoanEmi, postLoanDisbursement } from "../../data/financeLink";
import { bankNames, loanKinds, payModes, loanStats, colorOf, nextLoanId } from "../../data/loanData";
import { addLoan, markEmiPaid } from "../../data/loanActions";
import LoanCard from "./LoanCard";
import Calendar from "./Calendar";
import Reports from "./Reports";
import LoanDrawer from "./LoanDrawer";
import "./Loans.css";

const NO_MODAL = {};
const money = (v) => formatINR(Math.round(Number(v) || 0));
const tabs = [
  { id: "loans", label: "Loans" },
  { id: "calendar", label: "EMI calendar" },
  { id: "reports", label: "Outstanding and interest" },
];
const creditBanks = banks.filter((b) => b.kind !== "Cash");

export default function Loans() {
  const [s, setS, resetS] = useLoans();
  const [tab, setTab] = useState("loans");
  const [openId, setOpenId] = useState(null);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  const m = modal || NO_MODAL; // never null, so handlers can read m.type safely
  const at = (type) => (m.type === type ? modal : null);
  const say = (text, kind = "ok") => setToast((t) => ({ text, kind, id: (t ? t.id : 0) + 1 }));
  const closeModal = () => setModal(null);

  const today = todayISO();
  const all = s.loans.map((loan) => ({ loan, st: loanStats(loan, s.paid) }));
  const active = all.filter((x) => !x.st.closed);
  const nextUp = active.slice().sort((a, b) => (a.st.next.due < b.st.next.due ? -1 : 1))[0];
  const owed = all.reduce((t, x) => t + x.st.outstanding, 0);
  const monthly = active.reduce((t, x) => t + x.st.emi, 0);
  const interestPaid = all.reduce((t, x) => t + x.st.interestPaid, 0);
  const overdue = active.filter((x) => x.st.days < 0).length;
  const openItem = all.find((x) => x.loan.id === openId) || null;

  /* ----- pay an EMI ----- */
  const openPay = (loan) => {
    const st = loanStats(loan, s.paid);
    if (!st.next) return;
    setOpenId(null);
    setModal({ type: "pay", loan, st, row: st.next, options: banks.map((b) => `${b.name} (${money(balanceOf(b.code))})`) });
  };

  const savePay = (d) => {
    const { loan, st, row } = m;
    const bank = banks.find((b) => d.bank.startsWith(b.name));
    if (!bank) return say("Choose where the money comes from.", "warn");
    if (row.emi > balanceOf(bank.code)) return say(`${bank.name} does not have ${money(row.emi)}.`, "warn");
    // The Finance books are written here, not inside the state update
    const jv = postLoanEmi({
      date: today, loanNo: loan.id, bank: bank.code, principal: row.principal, interest: row.interest,
      memo: `EMI ${row.n} of ${loan.tenure}, ${loan.bank} ${loan.id}`, openingPrincipal: loan.booked ? 0 : st.outstanding,
    });
    setS((x) => markEmiPaid(x, loan.id, row.n, { date: today, bank: bank.code, jv }));
    say(`EMI ${row.n} paid. ${money(row.principal)} reduced the loan and ${money(row.interest)} went to interest. Posted as ${jv}.`);
    closeModal();
  };

  /* ----- a new loan ----- */
  const saveLoan = (d) => {
    const amount = Number(d.amount);
    const rate = Number(d.rate);
    const tenure = Number(d.tenure);
    const dueDay = Number(d.dueDay);
    if (!(amount > 0)) return say("The loan amount must be more than 0.", "warn");
    if (!(rate > 0 && rate < 40)) return say("Enter the yearly interest rate, for example 9.5.", "warn");
    if (!(tenure >= 1 && tenure <= 360)) return say("The tenure must be between 1 and 360 months.", "warn");
    if (!(dueDay >= 1 && dueDay <= 28)) return say("The EMI due day must be between 1 and 28.", "warn");
    const bank = creditBanks.find((b) => d.credit.startsWith(b.name));
    if (!bank) return say("Choose the account the money is credited to.", "warn");
    const id = nextLoanId(s.loans);
    const jv = postLoanDisbursement({ date: today, loanNo: id, bank: bank.code, amount, memo: `Loan ${id} from ${d.bank} disbursed` });
    const loan = { id, bank: d.bank, kind: d.kind, amount, rate, tenure, disbursed: today, dueDay, purpose: d.purpose, asset: d.asset, accountNo: d.accountNo, booked: true, docs: [{ name: "Sanction letter", ok: true }] };
    setS((x) => addLoan(x, loan));
    say(`${id} added. ${money(amount)} was credited to ${bank.name} (${jv}).`);
    setTab("loans");
    closeModal();
  };

  const askReset = () =>
    setModal({
      type: "ask", title: "Reset demo data?", message: "Loans you added and EMIs you paid here will be reset. Entries already posted to Finance stay there.", label: "Yes, reset",
      run: () => { resetS(); setOpenId(null); closeModal(); say("Demo data restored."); },
    });

  const nextDays = nextUp ? nextUp.st.days : 0;

  return (
    <div className="ln">
      <PageHeader icon={Landmark} title="Loans and EMI" description="Every bank loan, its repayment schedule, and the EMI you owe next. Principal and interest are booked correctly when you pay.">
        <div className="ln-actions">
          <button type="button" className="btn btn-ghost" onClick={askReset}><RotateCcw size={15} />Reset demo data</button>
          <button type="button" className="btn btn-primary" onClick={() => setModal({ type: "new" })}><Plus size={16} />Add loan</button>
        </div>
      </PageHeader>

      {/* The next payment, and where all loans stand */}
      <section className="ln-hero">
        <div className={`ln-nextemi ${nextUp && nextDays < 0 ? "late" : ""}`}>
          <small><CalendarClock size={14} />Next EMI to pay</small>
          {nextUp ? (
            <>
              <strong>{money(nextUp.st.next.emi)}</strong>
              <span>{nextUp.loan.bank}, {nextUp.loan.kind}. EMI {nextUp.st.next.n} of {nextUp.loan.tenure}</span>
              <em>{nextDays < 0 ? `${-nextDays} day${nextDays === -1 ? "" : "s"} overdue (due ${fmtShort(nextUp.st.next.due)})` : nextDays === 0 ? "Due today" : `Due ${fmtShort(nextUp.st.next.due)}, in ${nextDays} day${nextDays === 1 ? "" : "s"}`}</em>
              <button type="button" className="btn btn-primary" onClick={() => openPay(nextUp.loan)}>Pay now</button>
            </>
          ) : (
            <strong>All loans repaid</strong>
          )}
        </div>
        <ul className="ln-totals">
          <li><small>Total still owed</small><b>{money(owed)}</b></li>
          <li><small>EMIs every month</small><b>{money(monthly)}</b></li>
          <li><small>Interest paid so far</small><b>{money(interestPaid)}</b></li>
          <li className={overdue ? "bad" : ""}><small>EMIs overdue</small><b>{overdue}</b></li>
        </ul>
      </section>

      <div className="ln-tabs" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={`ln-tab ${tab === t.id ? "on" : ""}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {tab === "loans" && (
        <div className="ln-grid">
          {all.map(({ loan, st }) => (
            <LoanCard key={loan.id} loan={loan} st={st} color={colorOf(s.loans, loan.id)} onPay={openPay} onOpen={setOpenId} />
          ))}
        </div>
      )}
      {tab === "calendar" && <Calendar loans={s.loans} paid={s.paid} onPay={openPay} onOpen={setOpenId} />}
      {tab === "reports" && <Reports loans={s.loans} paid={s.paid} />}

      <LoanDrawer loan={openItem ? openItem.loan : null} st={openItem ? openItem.st : null} color={openItem ? colorOf(s.loans, openItem.loan.id) : "#4d8dff"} onPay={openPay} onClose={() => setOpenId(null)} />

      {at("pay") && (
        <Modal open title={`Pay EMI ${m.row.n} of ${m.loan.tenure}`} subtitle={`${m.loan.bank}, ${m.loan.id}. Due ${fmtShort(m.row.due)}.`} onClose={closeModal}>
          <div className="ln-split">
            <div className="ln-split-total"><small>EMI to pay</small><b>{money(m.row.emi)}</b></div>
            <div className="ln-split-bar" role="img" aria-label="Principal and interest">
              <i className="p" style={{ width: `${(m.row.principal / m.row.emi) * 100}%` }} />
              <i className="i" style={{ width: `${(m.row.interest / m.row.emi) * 100}%` }} />
            </div>
            <ul>
              <li><i className="p" /><span>Principal. Reduces the loan, not an expense</span><b>{money(m.row.principal)}</b></li>
              <li><i className="i" /><span>Interest. This is the cost of the loan</span><b>{money(m.row.interest)}</b></li>
              <li><span>Loan left after this EMI</span><b>{money(m.row.balance)}</b></li>
            </ul>
          </div>
          <RecordForm key={m.loan.id + m.row.n} fields={[
            { name: "bank", label: "Pay from (balance shown)", type: "select", required: true, wide: true, options: m.options },
            { name: "mode", label: "Payment mode", type: "select", options: payModes },
          ]} initial={{ bank: "", mode: payModes[0] }} submitLabel="Pay EMI" onSubmit={savePay} onCancel={closeModal} />
        </Modal>
      )}

      {at("new") && (
        <Modal open title="Add a loan" subtitle="The money is credited to your account today, and the EMI schedule starts next month." onClose={closeModal}>
          <RecordForm key="nl" fields={[
            { name: "bank", label: "Bank", type: "select", options: bankNames },
            { name: "kind", label: "Type of loan", type: "select", options: loanKinds },
            { name: "amount", label: "Loan amount (₹)", type: "number", required: true },
            { name: "rate", label: "Interest rate (% a year)", type: "number", required: true },
            { name: "tenure", label: "Tenure (months)", type: "number", required: true },
            { name: "dueDay", label: "EMI due on day", type: "number", required: true },
            { name: "credit", label: "Money credited to", type: "select", required: true, wide: true, options: creditBanks.map((b) => `${b.name} (${money(balanceOf(b.code))})`) },
            { name: "purpose", label: "Purpose", type: "text", required: true, wide: true },
            { name: "asset", label: "Asset linked (optional)", type: "text" },
            { name: "accountNo", label: "Loan account number", type: "text" },
          ]} initial={{ bank: bankNames[0], kind: loanKinds[0], amount: "", rate: "", tenure: 60, dueDay: 5, credit: "", purpose: "", asset: "", accountNo: "" }} submitLabel="Add loan" onSubmit={saveLoan} onCancel={closeModal} />
        </Modal>
      )}

      {at("ask") && <ConfirmDialog open title={m.title} message={m.message} confirmLabel={m.label} onConfirm={m.run} onCancel={closeModal} />}
      <Toast toast={toast} onDone={() => setToast(null)} />
    </div>
  );
}