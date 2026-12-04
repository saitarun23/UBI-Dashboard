export default function Gauge({ value, label }) {
  const pct = Math.max(0, Math.min(100, value));
  const length = Math.PI * 70;
  const tone = pct >= 95 ? "#34d399" : pct >= 85 ? "#fbbf24" : "#f87171";

  return (
    <figure className="qa-gauge">
      <svg viewBox="0 0 180 104" role="img" aria-label={`${label}: ${pct} percent`}>
        <path d="M 20 90 A 70 70 0 0 1 160 90" className="qa-gauge-bg" />
        <path
          d="M 20 90 A 70 70 0 0 1 160 90"
          className="qa-gauge-fg"
          style={{ stroke: tone, strokeDasharray: length, strokeDashoffset: length - (length * pct) / 100 }}
        />
        <text x="90" y="84" textAnchor="middle" className="qa-gauge-num">
          {pct}%
        </text>
      </svg>
      <figcaption>{label}</figcaption>
    </figure>
  );
}