import { fmtClock } from "../../data/shopfloorData";

export default function LogFeed({ items, showMachine = true }) {
  if (items.length === 0) {
    return <p className="lg-empty">Nothing yet. Events appear here as work happens.</p>;
  }

  return (
    <ul className="lg">
      {items.map((e) => (
        <li key={e.id} className={`lg-item lg-${e.kind}`}>
          <span className="lg-dot" />
          <div>
            <strong>{e.text}</strong>
            <small>
              {fmtClock(e.at)}
              {showMachine ? ` - ${e.machine}` : ""}
            </small>
          </div>
        </li>
      ))}
    </ul>
  );
}