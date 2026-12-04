import { processes, defectTypes } from "../../data/qualityData";

export default function DefectGrid({ events, selected, onSelect }) {
  const matrix = {};
  events.forEach((e) => {
    const k = `${e.process}|${e.defect}`;
    matrix[k] = (matrix[k] || 0) + 1;
  });

  const max = Math.max(1, ...Object.values(matrix));
  const rowTotal = (p) => defectTypes.reduce((s, d) => s + (matrix[`${p}|${d}`] || 0), 0);
  const colTotal = (d) => processes.reduce((s, p) => s + (matrix[`${p}|${d}`] || 0), 0);

  let top = null;
  Object.entries(matrix).forEach(([k, n]) => {
    if (!top || n > top.n) top = { k, n };
  });
  const [topProcess, topDefect] = top ? top.k.split("|") : ["", ""];

  const isOn = (p, d) => selected && selected.process === p && selected.defect === d;

  return (
    <div className="qa-heat-wrap">
      {top ? (
        <p className="qa-heat-top">
          Most failures: <b>{topProcess}</b> with <b>{topDefect.toLowerCase()}</b> problems ({top.n} time
          {top.n > 1 ? "s" : ""}).
        </p>
      ) : (
        <p className="qa-heat-top">No failed checks yet. Good news.</p>
      )}

      <div className="qa-heat-scroll">
        <table className="qa-heat" aria-label="Failures by process and defect type">
          <thead>
            <tr>
              <th />
              {defectTypes.map((d) => (
                <th key={d}>{d}</th>
              ))}
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {processes.map((p) => (
              <tr key={p}>
                <th scope="row">{p}</th>
                {defectTypes.map((d) => {
                  const n = matrix[`${p}|${d}`] || 0;
                  return (
                    <td key={d}>
                      <button
                        type="button"
                        className={`qa-cell ${n === 0 ? "zero" : ""} ${isOn(p, d) ? "on" : ""}`}
                        style={n > 0 ? { backgroundColor: `rgba(248, 113, 113, ${0.18 + 0.72 * (n / max)})` } : undefined}
                        onClick={() => (n > 0 ? onSelect(isOn(p, d) ? null : { process: p, defect: d }) : null)}
                        disabled={n === 0}
                        aria-label={`${p}, ${d}: ${n} failure${n === 1 ? "" : "s"}`}
                      >
                        {n > 0 ? n : "-"}
                      </button>
                    </td>
                  );
                })}
                <td className="qa-heat-total">{rowTotal(p)}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">Total</th>
              {defectTypes.map((d) => (
                <td key={d} className="qa-heat-total">
                  {colTotal(d)}
                </td>
              ))}
              <td className="qa-heat-total">{events.length}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}