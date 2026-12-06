// A ring split into coloured parts, with the total in the middle
export default function Donut({ parts, total, label }) {
  const R = 74;
  const C = 2 * Math.PI * R;
  const sum = parts.reduce((t, p) => t + p.value, 0) || 1;
  // Each part starts where the one before it ended
  const segs = parts
    .filter((p) => p.value > 0)
    .reduce((acc, p) => [...acc, { ...p, len: (p.value / sum) * C, start: acc.length ? acc[acc.length - 1].start + acc[acc.length - 1].len : 0 }], []);

  return (
    <svg className="ex-donut" viewBox="0 0 200 200" role="img" aria-label={label}>
      <circle cx="100" cy="100" r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="26" />
      {segs.map((p) => (
        <circle key={p.name} cx="100" cy="100" r={R} fill="none" stroke={p.color} strokeWidth="26" strokeDasharray={`${p.len} ${C - p.len}`} strokeDashoffset={-p.start} transform="rotate(-90 100 100)" />
      ))}
      <text x="100" y="94" textAnchor="middle" className="ex-donut-big">{total}</text>
      <text x="100" y="116" textAnchor="middle" className="ex-donut-small">{label}</text>
    </svg>
  );
}