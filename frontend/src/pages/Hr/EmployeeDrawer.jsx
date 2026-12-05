import { Pencil, Plus } from "lucide-react";
import Drawer from "../../components/common/Drawer";
import { formatINR } from "../../data/dashboardData";
import { fmtShort, todayISO } from "../../utils/dates";
import { leaveTypes, leaveUsed, monthCounts, monthOf, deptColor } from "../../data/hrData";

const money = (v) => formatINR(Math.round(Number(v) || 0));

export default function EmployeeDrawer({ emp, s, api, onClose }) {
  if (!emp) return null;
  const month = monthOf(todayISO());
  const c = monthCounts(s.attendance, emp.id, month);
  const gross = emp.basic + emp.hra + emp.allowance;
  const myAdv = s.advances.filter((a) => a.empId === emp.id);
  const myLeaves = s.leaves.filter((l) => l.empId === emp.id).slice(0, 4);

  return (
    <Drawer
      open
      title={emp.name}
      subtitle={`${emp.id} - ${emp.role}, ${emp.dept}`}
      tone={deptColor[emp.dept]}
      onClose={onClose}
      footer={
        <div className="hr-foot">
          <button type="button" className="btn btn-ghost" onClick={() => api.onEdit(emp)}><Pencil size={14} />Edit</button>
          <button type="button" className="btn btn-ghost" onClick={() => api.onAdvance(emp)}><Plus size={14} />Give advance</button>
        </div>
      }
    >
      <dl className="hr-info">
        <div><dt>Shift</dt><dd>{emp.shift}</dd></div>
        <div><dt>Joined</dt><dd>{fmtShort(emp.joined)} {emp.joined.slice(0, 4)}</dd></div>
        <div><dt>Phone</dt><dd>{emp.phone}</dd></div>
        <div><dt>Bank account</dt><dd>{emp.bank}</dd></div>
      </dl>

      <h4 className="hr-h">Salary structure</h4>
      <table className="hr-mini">
        <tbody>
          <tr><td>Basic</td><td>{money(emp.basic)}</td></tr>
          <tr><td>HRA</td><td>{money(emp.hra)}</td></tr>
          <tr><td>Allowance</td><td>{money(emp.allowance)}</td></tr>
          <tr className="tot"><td>Monthly gross</td><td>{money(gross)}</td></tr>
        </tbody>
      </table>

      <h4 className="hr-h">This month</h4>
      <div className="hr-pills">
        <span className="hr-pill p">{c.P + c.LT} present</span>
        <span className="hr-pill a">{c.A} absent</span>
        <span className="hr-pill h">{c.H} half day</span>
        <span className="hr-pill l">{c.L} leave</span>
        <span className="hr-pill lt">{c.LT} late</span>
      </div>

      <h4 className="hr-h">Leave balance this year</h4>
      <div className="hr-bal">
        {Object.entries(leaveTypes).map(([t, total]) => {
          const used = leaveUsed(s.leaves, emp.id, t);
          return (
            <div key={t}>
              <span>{t}</span>
              <div className="hr-bar"><i style={{ width: `${Math.max(0, ((total - used) / total) * 100)}%` }} /></div>
              <b>{total - used} of {total}</b>
            </div>
          );
        })}
      </div>

      {myLeaves.length > 0 && (
        <>
          <h4 className="hr-h">Recent leave</h4>
          <ul className="hr-list">
            {myLeaves.map((l) => (<li key={l.id}><span>{l.type}, {l.days} day{l.days === 1 ? "" : "s"} from {fmtShort(l.from)}</span><em className={`st ${l.status.toLowerCase()}`}>{l.status}</em></li>))}
          </ul>
        </>
      )}

      <h4 className="hr-h">Advances and loans</h4>
      {myAdv.length === 0 ? (
        <p className="hr-note">No advance taken.</p>
      ) : (
        <ul className="hr-list">
          {myAdv.map((a) => (
            <li key={a.id}>
              <span>{a.purpose}<small>{money(a.amount)} on {fmtShort(a.date)}, {money(a.monthly)} a month</small></span>
              <b>{a.balance > 0 ? `${money(a.balance)} left` : "Cleared"}</b>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}