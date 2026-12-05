import { Printer } from "lucide-react";
import Drawer from "../../components/common/Drawer";
import { formatINR } from "../../data/dashboardData";
import { fmtShort } from "../../utils/dates";
import { monthName } from "../../data/hrData";

const money = (v) => formatINR(Math.round(Number(v) || 0));

export default function PayslipDrawer({ line, month, run, onClose }) {
  if (!line) return null;
  const earn = [["Basic", line.basic], ["HRA", line.hra], ["Allowance", line.allowance], [`Overtime (${line.ot} h)`, line.otPay]];
  const ded = [[`Loss of pay (${line.lopDays} day${line.lopDays === 1 ? "" : "s"})`, line.lop], ["Provident fund", line.pf], ["ESI", line.esi], ["Advance recovery", line.adv]];

  return (
    <Drawer
      open
      title={`Payslip, ${monthName(month)}`}
      subtitle={`${line.name} - ${line.empId}`}
      tone="green"
      onClose={onClose}
      footer={<button type="button" className="btn btn-ghost" onClick={() => window.print()}><Printer size={14} />Print payslip</button>}
    >
      <div className="hr-slip">
        <header>
          <div><h4>PAYSLIP</h4><small>Packaging Factory, Plant 01</small></div>
          <div className="r"><b>{monthName(month)}</b><small>Paid {fmtShort(run.paidOn)} by {run.mode}</small></div>
        </header>
        <div className="hr-slip-grid">
          <div><small>Employee</small><b>{line.name}</b><span>{line.role}, {line.dept}</span></div>
          <div><small>Days</small><span>Working days: <b>{line.working}</b></span><span>Paid days: <b>{line.presentDays}</b></span><span>Bank: <b>{line.bank}</b></span></div>
        </div>
        <div className="hr-slip-cols">
          <table>
            <thead><tr><th>Earnings</th><th>Amount</th></tr></thead>
            <tbody>
              {earn.map(([k, v]) => (<tr key={k}><td>{k}</td><td>{money(v)}</td></tr>))}
              <tr className="tot"><td>Gross pay</td><td>{money(line.gross)}</td></tr>
            </tbody>
          </table>
          <table>
            <thead><tr><th>Deductions</th><th>Amount</th></tr></thead>
            <tbody>
              {ded.map(([k, v]) => (<tr key={k}><td>{k}</td><td>{money(v)}</td></tr>))}
              <tr className="tot"><td>Total deductions</td><td>{money(line.deductions)}</td></tr>
            </tbody>
          </table>
        </div>
        <div className="hr-slip-net"><span>Net salary</span><b>{money(line.net)}</b></div>
        <p className="hr-slip-foot">Computer generated payslip. Statutory rates must be confirmed by the company accountant.</p>
      </div>
    </Drawer>
  );
}