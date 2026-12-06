import { useCallback, useMemo, useState } from "react";
import { UsersRound, RotateCcw, Search, UserPlus, Check, X, CalendarPlus } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useHr from "../../hooks/useHr";
import { addDays, todayISO, fmtShort } from "../../utils/dates";
import {
  departments, shifts, deptColor, initials, leaveTypes, leaveUsed, approvers, payrollSteps,
  isSunday, monthName, nextId, shiftMonth, monthOf, getRun,
} from "../../data/hrData";
import { addEmployee, patchEmployee, addLeave, decideLeave, addAdvance } from "../../data/hrActions";
import AttendanceGrid from "./AttendanceGrid";
import PayrollRun from "./PayrollRun";
import EmployeeDrawer from "./EmployeeDrawer";
import "./Hr.css";

const NO_MODAL = {};
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v);
const tabs = [
  { id: "employees", label: "Employees" },
  { id: "attendance", label: "Attendance" },
  { id: "leave", label: "Leave" },
  { id: "payroll", label: "Payroll" },
];
const dotClass = { P: "p", LT: "p", A: "a", H: "h", L: "l" };

/* ------------------------------------------------------------------
   Pop-up forms
------------------------------------------------------------------- */
function EmployeeModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const fields = [
    { name: "name", label: "Full name", type: "text", required: true, wide: true },
    { name: "dept", label: "Department", type: "select", options: departments },
    { name: "role", label: "Designation", type: "text", required: true, placeholder: "e.g. Machine operator" },
    { name: "shift", label: "Shift", type: "select", options: shifts },
    { name: "phone", label: "Phone", type: "text" },
    { name: "basic", label: "Basic salary (₹)", type: "number", required: true },
    { name: "hra", label: "HRA (₹)", type: "number" },
    { name: "allowance", label: "Allowance (₹)", type: "number" },
    { name: "bank", label: "Bank account (last 4 digits)", type: "text", wide: true, placeholder: "XXXX 1234" },
  ];
  return (
    <Modal open title={form.id ? "Edit employee" : "Add employee"} subtitle={form.id || "They appear in attendance and payroll straight away."} onClose={onClose}>
      <RecordForm key={form.id || "new"} fields={fields} initial={form.values} submitLabel={form.id ? "Save changes" : "Add employee"} onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function LeaveModal({ form, people, onSubmit, onClose }) {
  if (!form) return null;
  const fields = [
    { name: "who", label: "Employee", type: "select", required: true, wide: true, options: people },
    { name: "type", label: "Leave type", type: "select", options: Object.keys(leaveTypes) },
    { name: "days", label: "Number of days", type: "number", required: true },
    { name: "from", label: "First day", type: "date", required: true },
    { name: "reason", label: "Reason", type: "text", wide: true },
  ];
  return (
    <Modal open title="Apply for leave" subtitle="It waits for approval. Once approved, the days turn blue in the attendance grid." onClose={onClose}>
      <RecordForm key="leave" fields={fields} initial={form.values} submitLabel="Apply" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function AdvanceModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const fields = [
    { name: "amount", label: "Amount (₹)", type: "number", required: true },
    { name: "monthly", label: "Deduct each month (₹)", type: "number", required: true },
    { name: "purpose", label: "Purpose", type: "text", required: true, wide: true },
    { name: "approvedBy", label: "Approved by", type: "select", required: true, wide: true, options: approvers },
  ];
  return (
    <Modal open title="Give advance" subtitle={form.emp.name} onClose={onClose}>
      <RecordForm key={form.emp.id} fields={fields} initial={{ amount: "", monthly: "", purpose: "", approvedBy: "" }} submitLabel="Give advance" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

/* ------------------------------------------------------------------
   The page
------------------------------------------------------------------- */
export default function Hr() {
  const [s, setS, resetS] = useHr();
  const [tab, setTab] = useState("employees");
  const [openId, setOpenId] = useState(null);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("All departments");

  const m = modal || NO_MODAL; // never null, so handlers can read m.id safely
  const at = (type) => (m.type === type ? modal : null);
  const say = (text, kind = "ok") => setToast({ text, kind, id: Date.now() });
  const clearToast = useCallback(() => setToast(null), []);
  const closeModal = () => setModal(null);

  const today = todayISO();
  const staff = s.employees.filter((e) => e.status === "Active");
  const byId = useMemo(() => Object.fromEntries(s.employees.map((e) => [e.id, e])), [s.employees]);
  const openEmp = s.employees.find((e) => e.id === openId) || null;
  const people = staff.map((e) => `${e.id} - ${e.name}`);

  /* ----- today's roll call ----- */
  const weeklyOff = isSunday(today);
  const mark = (e) => (s.attendance[e.id] || {})[today];
  const present = staff.filter((e) => mark(e) === "P" || mark(e) === "LT").length;
  const half = staff.filter((e) => mark(e) === "H").length;
  const absent = staff.filter((e) => mark(e) === "A").length;
  const onLeave = staff.filter((e) => mark(e) === "L").length;
  const unmarked = weeklyOff ? 0 : staff.length - present - half - absent - onLeave;
  const pct = (n) => `${staff.length ? (n / staff.length) * 100 : 0}%`;

  const lastMonth = shiftMonth(monthOf(today), -1);
  const runKeys = Array.from(new Set([...Object.keys(s.payroll), lastMonth])).sort().reverse();
  const openRun = runKeys.map((k) => ({ k, ...getRun(s, k) })).find((r) => !r.closed);
  const pending = s.leaves.filter((l) => l.status === "Pending");

  /* ----- employees ----- */
  const shown = staff
    .filter((e) => dept === "All departments" || e.dept === dept)
    .filter((e) => !query.trim() || [e.name, e.id, e.role, e.dept].join(" ").toLowerCase().includes(query.trim().toLowerCase()));

  const openAdd = () => setModal({ type: "emp", values: { name: "", dept: departments[0], role: "", shift: shifts[0], phone: "", basic: "", hra: 0, allowance: 0, bank: "" } });
  const openEdit = (e) => {
    setOpenId(null);
    setModal({ type: "emp", id: e.id, values: { name: e.name, dept: e.dept, role: e.role, shift: e.shift, phone: e.phone, basic: e.basic, hra: e.hra, allowance: e.allowance, bank: e.bank } });
  };

  const saveEmp = (d) => {
    if (!(Number(d.basic) > 0)) return say("Basic salary must be more than 0.", "warn");
    const vals = { ...d, basic: Number(d.basic), hra: Number(d.hra), allowance: Number(d.allowance) };
    if (m.id) {
      setS((x) => patchEmployee(x, m.id, vals));
      say(`${m.id} saved.`);
    } else {
      const e = { ...vals, id: nextId(s.employees, "EMP"), pf: true, joined: today, status: "Active" };
      setS((x) => addEmployee(x, e));
      say(`${e.name} added as ${e.id}.`);
    }
    closeModal();
  };

  /* ----- leave ----- */
  const openLeave = () => setModal({ type: "leave", values: { who: "", type: "Casual", days: 1, from: addDays(today, 1), reason: "" } });

  const saveLeave = (d) => {
    const empId = d.who.split(" - ")[0];
    const days = Number(d.days);
    if (!(days > 0)) return say("Number of days must be at least 1.", "warn");
    if (!isDate(d.from)) return say("Choose the first day of leave.", "warn");
    const left = leaveTypes[d.type] - leaveUsed(s.leaves, empId, d.type);
    if (days > left) return say(`Only ${left} ${d.type.toLowerCase()} leave day(s) are left for this employee.`, "warn");
    setS((x) => addLeave(x, { id: nextId(x.leaves, "LV"), empId, type: d.type, from: d.from, days, reason: d.reason, status: "Pending" }));
    say("Leave applied. It is waiting for approval.");
    closeModal();
  };

  const decide = (l, status) => {
    setS((x) => decideLeave(x, l.id, status));
    say(status === "Approved" ? `Leave approved. ${byId[l.empId].name} is marked on leave in the grid.` : "Leave rejected.", status === "Approved" ? "ok" : "delete");
  };

  /* ----- advance ----- */
  const saveAdvance = (d) => {
    const amount = Number(d.amount);
    const monthly = Number(d.monthly);
    if (!(amount > 0) || !(monthly > 0)) return say("Amount and monthly deduction must be more than 0.", "warn");
    if (monthly > amount) return say("The monthly deduction cannot be more than the advance.", "warn");
    setS((x) => addAdvance(x, { empId: m.emp.id, amount, monthly, balance: amount, date: today, purpose: d.purpose, approvedBy: d.approvedBy }));
    say(`Advance of ₹${amount.toLocaleString("en-IN")} recorded. It will be recovered in payroll.`);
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
        setOpenId(null);
        closeModal();
        say("Demo data restored.");
      },
    });

  const api = { onEdit: openEdit, onAdvance: (emp) => { setOpenId(null); setModal({ type: "advance", emp }); } };

  return (
    <div className="hr">
      <PageHeader icon={UsersRound} title="HR and Payroll" description="Who is in today, what each month of attendance is worth, and a guided payroll run from attendance to payslips.">
        <div className="hr-actions">
          <button type="button" className="btn btn-ghost" onClick={askReset}><RotateCcw size={15} />Reset demo data</button>
          <button type="button" className="btn btn-primary" onClick={openAdd}><UserPlus size={16} />Add employee</button>
        </div>
      </PageHeader>

      {/* Today's roll call */}
      <section className="hr-roll">
        <div className="hr-roll-main">
          <small>Roll call today</small>
          <h2>{weeklyOff ? "Weekly off" : `${present + half} of ${staff.length} at work`}</h2>
          <div className="hr-stack" role="img" aria-label="Today's attendance">
            <i className="p" style={{ width: pct(present) }} />
            <i className="h" style={{ width: pct(half) }} />
            <i className="l" style={{ width: pct(onLeave) }} />
            <i className="a" style={{ width: pct(absent) }} />
          </div>
        </div>
        <ul className="hr-roll-nums">
          <li className="p"><b>{present}</b>Present</li>
          <li className="a"><b>{absent}</b>Absent</li>
          <li className="l"><b>{onLeave}</b>On leave</li>
          <li className="n"><b>{unmarked}</b>Not marked</li>
          <li className="x"><b>{staff.length}</b>Employees</li>
        </ul>
        <button type="button" className="hr-roll-pay" onClick={() => setTab("payroll")}>
          <small>Payroll pending</small>
          {openRun ? (<><b>{monthName(openRun.k)}</b><span>Step {openRun.step + 1} of 9: {payrollSteps[openRun.step]}</span></>) : (<><b>All paid</b><span>No payroll waiting</span></>)}
        </button>
      </section>

      <div className="hr-tabs" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={`hr-tab ${tab === t.id ? "on" : ""}`} onClick={() => setTab(t.id)}>
            {t.label}
            {t.id === "leave" && pending.length > 0 && <em>{pending.length}</em>}
          </button>
        ))}
      </div>

      {/* ---------------- Employees ---------------- */}
      {tab === "employees" && (
        <>
          <div className="hr-toolbar">
            <label className="hr-search"><Search size={16} /><input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, ID or designation..." /></label>
            <select value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Filter by department">
              <option>All departments</option>
              {departments.map((d) => (<option key={d}>{d}</option>))}
            </select>
          </div>
          <div className="hr-people">
            {shown.map((e) => {
              const v = mark(e);
              return (
                <button type="button" key={e.id} className="hr-person" onClick={() => setOpenId(e.id)}>
                  <i className={`hr-avatar grad-${deptColor[e.dept]}`}>{initials(e.name)}</i>
                  <span className="hr-person-main">
                    <b>{e.name}</b>
                    <small>{e.role}</small>
                    <small>{e.dept} - {e.shift}</small>
                  </span>
                  <span className={`hr-today ${v ? dotClass[v] : "n"}`} title="Today">{weeklyOff ? "Off" : v === "LT" ? "Late" : v === "P" ? "In" : v === "A" ? "Absent" : v === "H" ? "Half" : v === "L" ? "Leave" : "?"}</span>
                </button>
              );
            })}
            {shown.length === 0 && <p className="hr-note">No employees match.</p>}
          </div>
        </>
      )}

      {tab === "attendance" && <AttendanceGrid s={s} setS={setS} say={say} />}

      {/* ---------------- Leave ---------------- */}
      {tab === "leave" && (
        <section className="hr-leave">
          <div className="hr-leavebar">
            <h3>Waiting for approval <em>{pending.length}</em></h3>
            <button type="button" className="btn btn-primary btn-sm" onClick={openLeave}><CalendarPlus size={14} />Apply for leave</button>
          </div>
          {pending.length === 0 ? (
            <div className="hr-card"><p className="hr-note">No leave is waiting.</p></div>
          ) : (
            <div className="hr-reqs">
              {pending.map((l) => {
                const e = byId[l.empId];
                const left = leaveTypes[l.type] - leaveUsed(s.leaves, l.empId, l.type);
                return (
                  <article key={l.id} className="hr-req">
                    <header><i className={`hr-avatar sm grad-${deptColor[e.dept]}`}>{initials(e.name)}</i><div><b>{e.name}</b><small>{e.dept}</small></div></header>
                    <p><b>{l.type} leave</b>, {l.days} day{l.days === 1 ? "" : "s"} from {fmtShort(l.from)}</p>
                    <small>{l.reason || "No reason given"}. {left} {l.type.toLowerCase()} day(s) left.</small>
                    <div className="hr-req-btns">
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => decide(l, "Approved")}><Check size={14} />Approve</button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => decide(l, "Rejected")}><X size={14} />Reject</button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          <div className="hr-card">
            <h3 className="hr-h3">Leave history</h3>
            <ul className="hr-list">
              {s.leaves.filter((l) => l.status !== "Pending").map((l) => (
                <li key={l.id}><span>{byId[l.empId].name}<small>{l.type}, {l.days} day{l.days === 1 ? "" : "s"} from {fmtShort(l.from)}</small></span><em className={`st ${l.status.toLowerCase()}`}>{l.status}</em></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {tab === "payroll" && <PayrollRun s={s} setS={setS} say={say} />}

      <EmployeeDrawer emp={openEmp} s={s} api={api} onClose={() => setOpenId(null)} />
      <EmployeeModal form={at("emp")} onSubmit={saveEmp} onClose={closeModal} />
      <LeaveModal form={at("leave")} people={people} onSubmit={saveLeave} onClose={closeModal} />
      <AdvanceModal form={at("advance")} onSubmit={saveAdvance} onClose={closeModal} />
      {at("ask") && <ConfirmDialog open title={m.title} message={m.message} confirmLabel={m.label} onConfirm={m.run} onCancel={closeModal} />}

      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}