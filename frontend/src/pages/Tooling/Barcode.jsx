export default function Barcode({ value }) {
  const text = String(value);
  const bars = [];
  let x = 4;

  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    for (let b = 0; b < 6; b += 1) {
      const w = (code >> b) & 1 ? 3 : 1.5;
      if (b % 2 === 0) {
        bars.push(<rect key={`${i}-${b}`} x={x} y="0" width={w} height="44" />);
      }
      x += w + 1.5;
    }
  }

  return (
    <figure className="barcode">
      <svg
        viewBox={`0 0 ${x + 4} 44`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`Barcode ${text}`}
      >
        {bars}
      </svg>
      <figcaption>{text}</figcaption>
    </figure>
  );
}