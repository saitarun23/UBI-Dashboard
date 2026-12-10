import "./DataTable.css";

export default function DataTable({ columns, rows, rowKey = "id", onRowClick, activeKey }) {
  const getKey = typeof rowKey === "function" ? rowKey : (r) => r[rowKey];

  return (
    <div className="dt-wrap">
      <table className="dt">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={getKey(r)}
              className={`${onRowClick ? "clickable" : ""} ${
                activeKey != null && getKey(r) === activeKey ? "active" : ""
              }`}
              onClick={onRowClick ? () => onRowClick(r) : undefined}
            >
              {columns.map((c) => (
                <td key={c.key} data-label={c.label} className={c.className || ""}>
                  {c.render ? c.render(r[c.key], r) : r[c.key]}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr className="dt-empty">
              <td colSpan={columns.length}>No records found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}