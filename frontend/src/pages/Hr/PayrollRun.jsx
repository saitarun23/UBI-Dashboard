import { useMemo, useState } from "react";
import { Check, AlertTriangle, FileText } from "lucide-react";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import { formatINR } from "../../data/dashboardData";
import { todayISO, fmtShort } from "../../utils/dates";
import {
  payrollSteps, payModes, approvers, getRun, computeLines, totals, monthName, monthCounts,
  shiftMonth, monthOf,
  OT_RATE, PF_RATE, PF_CEILING, ESI_RATE, ESI_LIMIT,
} from "../../data/hrData";
import { setOt, nextStep, payRun, closeRun } from "../../data/hrActions";
import PayslipDrawer from "./PayslipDrawer";

const money = (v) => formatINR(Math.round(Number(v) || 0));

// Steps 5, 6 and 7 ask one question each
const FORMS = {
  4: { title: "Verify payroll", sub: "Check the salary table, then confirm who verified it.", label: "Mark verified", fields: [{ name: "who", label: "Verified by", type: "select", required: true, wide: true, options: ["HR Manager", "Accountant", "Plant Head"] }], apply: (s, key, d) => nextStep(s, key, { verifiedBy: d.who }), done: "Payroll verified. It now needs approval." },
  5: { title: "Approve payroll", sub: "Only management can approve salaries for payment.", label: "Approve", fields: [{ name: "who", label: "Approved by", type: "select", required: true, wide: true, options: approvers }], apply: (s, key, d) => nextStep(s, key, { approvedBy: d.who }), done: "Payroll approved. You can pay salaries now." },
  6: { title: "Pay salaries", sub: "This locks the pay figures and takes this month's recovery off each advance.", label: "Pay salaries", fields: [{ name: "mode", label: "Payment mode", type: "select", required: true, wide: true, options: payModes }], apply: (s, key, d) => payRun(s, key, d.mode, todayISO()), done: "Salaries paid. Payslips are ready." },
};

export default function PayrollRun({ s, setS, say }) {
  const lastMonth = shiftMonth(monthOf(todayISO()), -1);
  const months = Array.from(new Set([...Object.keys(s.payroll), lastMonth])).sort().reverse();
  const [month, setMonth] = useState(() => months.find((k) => !getRun(s, k).closed) || months[0]);
  const [view, setView] = useState(null); // null means "the step we are on"
  const [modal, setModal] = useState(null);
  const [slip, setSlip] = useState(null);

  const run = getRun(s, month);
  const live = useMemo(() => computeLines(month, s.employees, s.attendance, run.otHours, s.advances), [month, s.employees, s.attendance, run.otHours, s.advances]);
  const lines = run.lines || live;
  const sum = totals(lines);
  const vs = view === null ? run.step : Math.min(view, run.step);
  const current = vs === run.step && !run.closed;

  const staff = s.employees.filter((e) => e.status === "Active");
  const noBank = staff.filter((e) => !e.bank);
  const unmarked = staff.map((e) => ({ e, n: monthCounts(s.attendance, e.id, month).unmarked })).filter((x) => x.n > 0);
  const blocked = (vs === 0 && noBank.length > 0) || (vs === 1 && unmarked.length > 0);

  const go = () => {
    setS((x) => nextStep(x, month));
    setView(null);
  };

  const submit = (d) => {
    const f = FORMS[modal];
    setS((x) => f.apply(x, month, d));
    say(f.done);
    setModal(null);
    setView(null);
  };

  const switchMonth = (k) => {
    setMonth(k);
    setView(null);
  };

  /* ----- what each step shows ----- */
  const body = () => {
    if (vs === 0) {
      return (
        <>
          <p className="hr-lead">Every active employee must have a salary structure and a bank account before salaries can be paid.</p>
          <table className="hr-table">
            <thead><tr><th>Employee</th><th>Department</th><th>Monthly gross</th><th>Bank account</th></tr></thead>
            <tbody>
              {staff.map((e) => (<tr key={e.id}><td><b>{e.name}</b></td><td>{e.dept}</td><td>{money(e.basic + e.hra + e.allowance)}</td><td>{e.bank || <span className="bad">Missing</span>}</td></tr>))}
            </tbody>
          </table>
          {noBank.length > 0 && <p className="hr-warn"><AlertTriangle size={14} />{noBank.length} employee(s) have no bank account. Add it in the Employees tab.</p>}
        </>
      );
    }
    if (vs === 1) {
      return (
        <>
          <p className="hr-lead">Days of absence and half days become loss of pay. Approved leave is paid.</p>
          <table className="hr-table">
            <thead><tr><th>Employee</th><th>Present</th><th>Late</th><th>Half day</th><th>Leave</th><th>Absent</th><th>Not marked</th></tr></thead>
            <tbody>
              {staff.map((e) => {
                const c = monthCounts(s.attendance, e.id, month);
                return (<tr key={e.id}><td><b>{e.name}</b></td><td>{c.P}</td><td>{c.LT}</td><td>{c.H}</td><td>{c.L}</td><td className={c.A ? "bad" : ""}>{c.A}</td><td className={c.unmarked ? "bad" : ""}>{c.unmarked}</td></tr>);
              })}
            </tbody>
          </table>
          {unmarked.length > 0 && <p className="hr-warn"><AlertTriangle size={14} />Some working days are not marked. Fix them in the Attendance tab before you continue.</p>}
        </>
      );
    }
    if (vs === 2) {
      return (
        <>
          <p className="hr-lead">Enter the overtime hours worked in {monthName(month)}. Overtime pays {OT_RATE} times the normal hourly rate.</p>
          <table className="hr-table">
            <thead><tr><th>Employee</th><th>Basic</th><th>Overtime hours</th><th>Overtime pay</th></tr></thead>
            <tbody>
              {staff.map((e) => {
                const l = lines.find((x) => x.empId === e.id);
                return (
                  <tr key={e.id}>
                    <td><b>{e.name}</b></td>
                    <td>{money(e.basic)}</td>
                    <td><input className="hr-in" type="number" min="0" disabled={!current} value={run.otHours[e.id] ?? ""} placeholder="0" onChange={(ev) => setS((x) => setOt(x, month, e.id, ev.target.value === "" ? "" : Math.max(0, Number(ev.target.value))))} /></td>
                    <td>{money(l ? l.otPay : 0)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      );
    }
    if (vs === 3 || vs === 4 || vs === 5 || vs === 6) {
      return (
        <>
          <p className="hr-lead">
            {vs === 3 && "The salary table below is worked out from attendance and overtime."}
            {vs === 4 && "Check every line, then mark the payroll as verified."}
            {vs === 5 && `Verified by ${run.verifiedBy || "-"}. Management must approve before any salary is paid.`}
            {vs === 6 && `Approved by ${run.approvedBy || "-"}. Pay the salaries to finish the money part.`}
          </p>
          <div className="hr-scroll">
            <table className="hr-table wide">
              <thead><tr><th>Employee</th><th>Gross</th><th>Loss of pay</th><th>PF</th><th>ESI</th><th>Advance</th><th>Deductions</th><th>Net salary</th></tr></thead>
              <tbody>
                {lines.map((l) => (<tr key={l.empId}><td><b>{l.name}</b><small>{l.lopDays ? `${l.lopDays} LOP day(s)` : ""}</small></td><td>{money(l.gross)}</td><td>{money(l.lop)}</td><td>{money(l.pf)}</td><td>{money(l.esi)}</td><td>{money(l.adv)}</td><td>{money(l.deductions)}</td><td><b>{money(l.net)}</b></td></tr>))}
              </tbody>
              <tfoot><tr><td>Total</td><td>{money(sum.gross)}</td><td>{money(sum.lop)}</td><td>{money(sum.pf)}</td><td>{money(sum.esi)}</td><td>{money(sum.adv)}</td><td>{money(sum.deductions)}</td><td>{money(sum.net)}</td></tr></tfoot>
            </table>
          </div>
          <p className="hr-note">Rates used (placeholders to confirm with your accountant): PF {PF_RATE * 100}% of basic up to {money(PF_CEILING)}, ESI {ESI_RATE * 100}% when gross is up to {money(ESI_LIMIT)}.</p>
        </>
      );
    }
    if (vs === 7) {
      return (
        <>
          <p className="hr-lead">Salaries were paid on {fmtShort(run.paidOn)} by {run.mode}. Open a payslip to view or print it.</p>
          <div className="hr-slips">
            {lines.map((l) => (
              <button type="button" key={l.empId} className="hr-slipbtn" onClick={() => setSlip(l)}>
                <FileText size={16} />
                <span><b>{l.name}</b><small>Net {money(l.net)}</small></span>
              </button>
            ))}
          </div>
        </>
      );
    }
    const exp = sum.gross - sum.lop;
    const rows = [["Dr", "Salaries and wages (expense)", exp, 0], ["Cr", "Employee PF payable", 0, sum.pf], ["Cr", "Employee ESI payable", 0, sum.esi], ["Cr", "Employee advances (recovered)", 0, sum.adv], ["Cr", "Bank or cash (net salaries paid)", 0, sum.net]];
    const dr = rows.reduce((a, r) => a + r[2], 0);
    const cr = rows.reduce((a, r) => a + r[3], 0);
    return (
      <>
        <p className="hr-lead">These are the entries Accounts will post for {monthName(month)} payroll.</p>
        <table className="hr-table">
          <thead><tr><th></th><th>Account</th><th>Debit</th><th>Credit</th></tr></thead>
          <tbody>
            {rows.map((r) => (<tr key={r[1]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td>{r[2] ? money(r[2]) : ""}</td><td>{r[3] ? money(r[3]) : ""}</td></tr>))}
          </tbody>
          <tfoot><tr><td></td><td>{dr === cr ? "Balanced" : "Not balanced"}</td><td>{money(dr)}</td><td>{money(cr)}</td></tr></tfoot>
        </table>
        <p className="hr-note">Employer PF and ESI contributions are not included. Confirm the company policy before posting.</p>
      </>
    );
  };

  // The button at the bottom of the step
  const action = () => {
    if (!current) return null;
    if (FORMS[vs]) return <button type="button" className="btn btn-primary" onClick={() => setModal(vs)}>{FORMS[vs].label}</button>;
    if (vs === 8) return <button type="button" className="btn btn-primary" onClick={() => { setS((x) => closeRun(x, month)); say(`${monthName(month)} payroll closed.`); }}>Close payroll</button>;
    const label = vs === 7 ? "Go to accounting entries" : vs === 3 ? "Send for verification" : "Continue";
    return <button type="button" className="btn btn-primary" disabled={blocked} onClick={go}>{label}</button>;
  };

  return (
    <section className="hr-card">
      <header className="hr-paybar">
        <h3>Payroll run</h3>
        <div className="hr-chips">
          {months.map((k) => (
            <button key={k} type="button" className={`hr-chip ${k === month ? "on" : ""}`} onClick={() => switchMonth(k)}>
              {monthName(k)}<em>{getRun(s, k).closed ? "Closed" : `Step ${getRun(s, k).step + 1}`}</em>
            </button>
          ))}
        </div>
      </header>

      <ol className="hr-steps">
        {payrollSteps.map((name, i) => {
          const done = i < run.step || run.closed;
          const reachable = i <= run.step;
          return (
            <li key={name} className={`${done ? "done" : ""} ${i === vs ? "now" : ""}`}>
              <button type="button" disabled={!reachable} onClick={() => setView(i === run.step ? null : i)}>
                <i>{done ? <Check size={13} /> : i + 1}</i>
                <span>{name}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="hr-stepbody">
        <h4>Step {vs + 1} of {payrollSteps.length}: {payrollSteps[vs]}</h4>
        {run.closed && <div className="hr-closed">This payroll is closed. Figures can no longer change.</div>}
        {body()}
        <div className="hr-stepfoot">{action()}</div>
      </div>

      {modal !== null && FORMS[modal] && (
        <Modal open title={FORMS[modal].title} subtitle={FORMS[modal].sub} onClose={() => setModal(null)}>
          <RecordForm key={modal} fields={FORMS[modal].fields} initial={{}} submitLabel={FORMS[modal].label} onSubmit={submit} onCancel={() => setModal(null)} />
        </Modal>
      )}
      <PayslipDrawer line={slip} month={month} run={run} onClose={() => setSlip(null)} />
    </section>
  );
}