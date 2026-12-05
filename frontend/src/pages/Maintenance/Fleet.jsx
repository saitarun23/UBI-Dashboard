const hex = { green: "#34d399", yellow: "#fbbf24", rose: "#f87171" };

export function HealthRing({ value, tone, size = 76 }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 64 64" className="mn-ring" style={{ width: size, height: size }} role="img" aria-label={`Health ${value} out of 100`}>
      <circle cx="32" cy="32" r={r} className="mn-ring-bg" />
      <circle
        cx="32"
        cy="32"
        r={r}
        className="mn-ring-fg"
        style={{ stroke: hex[tone], strokeDasharray: c, strokeDashoffset: c - (c * value) / 100 }}
        transform="rotate(-90 32 32)"
      />
      <text x="32" y="37" textAnchor="middle">
        {value}
      </text>
    </svg>
  );
}

// One bar per machine. The taller and greener the bar, the healthier the machine.
export function FleetStrip({ rows, onOpen }) {
  return (
    <div className="mn-fleet" role="group" aria-label="Machine health">
      {rows.map((r) => (
        <button
          key={r.m.id}
          type="button"
          className="mn-fbar"
          onClick={() => onOpen(r.m.id)}
          title={`${r.m.name}: health ${r.health.score}, ${r.status}`}
        >
          <b>{r.health.score}</b>
          <span className="mn-fbar-track">
            <i className={`t-${r.tone}`} style={{ height: `${Math.max(6, r.health.score)}%` }} />
          </span>
          <small>{r.m.name}</small>
          <em className={`mn-fdot s-${r.status.toLowerCase()}`} />
        </button>
      ))}
    </div>
  );
}