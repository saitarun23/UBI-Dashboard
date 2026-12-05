import { ChevronLeft, ChevronRight } from "lucide-react";
import { toISO, todayISO } from "../../utils/dates";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function MaintCalendar({ year, month, items, selected, onSelect, onPrev, onNext, onToday }) {
  const lead = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: count }, (_, i) => toISO(new Date(year, month, i + 1))),
  ];
  const today = todayISO();

  return (
    <div className="mn-cal">
      <div className="mn-cal-head">
        <div className="mn-cal-nav">
          <button type="button" className="mn-nav" onClick={onPrev} aria-label="Previous month">
            <ChevronLeft size={16} />
          </button>
          <b>
            {MONTHS[month]} {year}
          </b>
          <button type="button" className="mn-nav" onClick={onNext} aria-label="Next month">
            <ChevronRight size={16} />
          </button>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onToday}>
          Today
        </button>
      </div>

      <div className="mn-cal-scroll">
        <div className="mn-cal-grid">
          {DOW.map((d) => (
            <div key={d} className="mn-dow">
              {d}
            </div>
          ))}
          {cells.map((iso, i) =>
            iso ? (
              <button
                key={iso}
                type="button"
                className={`mn-day ${iso === today ? "today" : ""} ${iso === selected ? "on" : ""}`}
                onClick={() => onSelect(iso)}
                aria-label={`${iso}, ${(items[iso] || []).length} items`}
              >
                <span className="mn-day-n">{Number(iso.slice(8))}</span>
                {(items[iso] || []).slice(0, 2).map((it) => (
                  <span key={it.key} className={`mn-chip c-${it.tone}`}>
                    {it.label}
                  </span>
                ))}
                {(items[iso] || []).length > 2 && <span className="mn-more">+{items[iso].length - 2} more</span>}
              </button>
            ) : (
              <div key={`b${i}`} className="mn-day blank" />
            )
          )}
        </div>
      </div>

      <div className="mn-cal-legend">
        <span><i className="mn-chip c-red" />Breakdown</span>
        <span><i className="mn-chip c-blue" />Planned maintenance</span>
        <span><i className="mn-chip c-amber" />Maintenance due</span>
        <span><i className="mn-chip c-green" />Done</span>
      </div>
    </div>
  );
}