import { useMemo } from "react";
import { addDays, diffDays, fmtShort, isWeekend, todayISO, weekday } from "../../utils/dates";
import { processes, processColor, slotEnd } from "../../data/planningData";

const LABEL_W = 170;
const DAY_W = 58;

export default function Gantt({ machines, jobs, rangeStart, span = 14, onOpenJob }) {
  const today = todayISO();

  const days = useMemo(
    () => Array.from({ length: span }, (_, i) => addDays(rangeStart, i)),
    [rangeStart, span]
  );
  const rangeEnd = days[days.length - 1];

  // Work out the bars for each machine
  const bars = useMemo(() => {
    const map = {};
    jobs.forEach((job) => {
      (job.slots || []).forEach((slot) => {
        const end = slotEnd(slot);
        if (end < rangeStart || slot.start > rangeEnd) return; // not in view
        const from = slot.start < rangeStart ? rangeStart : slot.start;
        const to = end > rangeEnd ? rangeEnd : end;
        if (!map[slot.machine]) map[slot.machine] = [];
        map[slot.machine].push({
          job,
          slot,
          end,
          startIdx: diffDays(from, rangeStart),
          len: diffDays(to, from) + 1,
        });
      });
    });
    return map;
  }, [jobs, rangeStart, rangeEnd]);

  const template = {
    gridTemplateColumns: `${LABEL_W}px repeat(${span}, minmax(${DAY_W}px, 1fr))`,
  };

  return (
    <>
      <div className="gantt-scroll">
        <div className="gantt" style={{ minWidth: LABEL_W + span * DAY_W }}>
          <div className="g-row g-head" style={template}>
            <div className="g-label">Machine</div>
            {days.map((d) => (
              <div
                key={d}
                className={`g-day ${isWeekend(d) ? "weekend" : ""} ${d === today ? "today" : ""}`}
              >
                <small>{weekday(d)}</small>
                <b>{d.slice(8)}</b>
              </div>
            ))}
          </div>

          {processes.map((p) => {
            const list = machines.filter((m) => m.process === p.name);
            if (list.length === 0) return null;
            return (
              <div key={p.name}>
                <div className={`g-group-head grad-${p.color}`}>{p.name}</div>
                {list.map((m) => (
                  <div className="g-row" style={template} key={m.id}>
                    <div className="g-label">
                      <span className={`m-dot m-${m.status.toLowerCase()}`} />
                      <span>
                        <strong>{m.name}</strong>
                        <small>{m.status}</small>
                      </span>
                    </div>

                    {days.map((d, i) => (
                      <div
                        key={d}
                        className={`g-cell ${isWeekend(d) ? "weekend" : ""} ${d === today ? "today" : ""}`}
                        style={{ gridColumn: i + 2, gridRow: 1 }}
                      />
                    ))}

                    {(bars[m.name] || []).map((b) => (
                      <button
                        key={b.job.id + b.slot.id}
                        type="button"
                        className={`g-bar grad-${processColor[b.slot.process] || "blue"} ${
                          b.job.stage === "Completed" ? "done" : ""
                        } ${m.status === "Breakdown" ? "warn" : ""}`}
                        style={{ gridColumn: `${b.startIdx + 2} / span ${b.len}`, gridRow: 1 }}
                        onClick={() => onOpenJob(b.job.id)}
                        title={`${b.job.id} - ${b.job.product}\n${b.slot.process} on ${m.name}\n${fmtShort(
                          b.slot.start
                        )} to ${fmtShort(b.end)}`}
                      >
                        <b>{b.job.id.slice(-4)}</b>
                        {b.len >= 2 && <span>{b.job.customer}</span>}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <div className="g-legend">
        {processes.map((p) => (
          <span key={p.name}>
            <i className={`swatch grad-${p.color}`} />
            {p.name}
          </span>
        ))}
        <span>
          <i className="swatch swatch-down" />
          Booked on a machine that is down
        </span>
        <span>Click any bar to open the job.</span>
      </div>
    </>
  );
}