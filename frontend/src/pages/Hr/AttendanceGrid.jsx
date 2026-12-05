import { useState } from "react";
import { ChevronLeft, ChevronRight, CheckCheck } from "lucide-react";
import { todayISO, weekday } from "../../utils/dates";
import { codes, codeInfo, monthDays, monthOf, monthName, shiftMonth, isSunday, monthCounts, deptColor, initials } from "../../data/hrData";
import { setCell, markAllPresent } from "../../data/hrActions";

// Employees down the side, days across the top. Click a cell to change the mark.
export default function AttendanceGrid({ s, setS, say }) {
  const today = todayISO();
  const [month, setMonth] = useState(monthOf(today));
  const days = monthDays(month);
  const staff = s.employees.filter((e) => e.status === "Active");
  const thisMonth = month === monthOf(today);
  const oldest = shiftMonth(monthOf(today), -2);

  const click = (empId, iso) => {
    const now = (s.attendance[empId] || {})[iso];
    const next = !now ? "P" : codes[(codes.indexOf(now) + 1) % codes.length];
    setS((x) => setCell(x, empId, iso, next));
  };

  const markToday = () => {
    const missing = staff.filter((e) => !(s.attendance[e.id] || {})[today]).length;
    setS((x) => markAllPresent(x, today, staff.map((e) => e.id)));
    say(missing ? `${missing} unmarked employee${missing === 1 ? "" : "s"} marked present for today.` : "Everyone is already marked for today.", missing ? "ok" : "warn");
  };

  return (
    <section className="hr-card">
      <header className="hr-gridbar">
        <div className="hr-monthnav">
          <button type="button" aria-label="Earlier month" disabled={month <= oldest} onClick={() => setMonth(shiftMonth(month, -1))}><ChevronLeft size={18} /></button>
          <h3>{monthName(month)}</h3>
          <button type="button" aria-label="Later month" disabled={thisMonth} onClick={() => setMonth(shiftMonth(month, 1))}><ChevronRight size={18} /></button>
        </div>
        <ul className="hr-legend">
          {codes.map((c) => (<li key={c}><i className={`hr-cell ${codeInfo[c].cls}`}>{c}</i>{codeInfo[c].label}</li>))}
          <li><i className="hr-cell wo">WO</i>Weekly off</li>
        </ul>
        {thisMonth && (
          <button type="button" className="btn btn-primary btn-sm" onClick={markToday}>
            <CheckCheck size={14} />
            Mark all present today
          </button>
        )}
      </header>

      <div className="hr-gridscroll">
        <table className="hr-grid">
          <thead>
            <tr>
              <th className="who">Employee</th>
              {days.map((d) => (
                <th key={d} className={`${isSunday(d) ? "wo" : ""} ${d === today ? "today" : ""}`}>
                  <small>{weekday(d)[0]}</small>
                  {Number(d.slice(8))}
                </th>
              ))}
              <th className="sum">Present</th>
              <th className="sum">Absent</th>
              <th className="sum">Leave</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((e) => {
              const row = s.attendance[e.id] || {};
              const c = monthCounts(s.attendance, e.id, month);
              return (
                <tr key={e.id}>
                  <td className="who">
                    <i className={`hr-avatar sm grad-${deptColor[e.dept]}`}>{initials(e.name)}</i>
                    <span><b>{e.name}</b><small>{e.shift}</small></span>
                  </td>
                  {days.map((d) => {
                    const v = row[d];
                    if (isSunday(d)) return <td key={d} className="wo"><i className="hr-cell wo">WO</i></td>;
                    const future = d > today;
                    return (
                      <td key={d} className={d === today ? "today" : ""}>
                        <button type="button" disabled={future} className={`hr-cell ${v ? codeInfo[v].cls : "none"}`} title={`${e.name}, ${d}: ${v ? codeInfo[v].label : future ? "Not yet" : "Not marked"}`} onClick={() => click(e.id, d)}>
                          {v || ""}
                        </button>
                      </td>
                    );
                  })}
                  <td className="sum">{c.P + c.LT}</td>
                  <td className="sum a">{c.A}</td>
                  <td className="sum">{c.L}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="hr-note">Click a cell to change it: Present, Absent, Half day, Leave, Late. Sundays are weekly off. Future days cannot be marked.</p>
    </section>
  );
}