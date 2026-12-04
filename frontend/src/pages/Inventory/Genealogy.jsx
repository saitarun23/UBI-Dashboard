import { ArrowDown, Pencil, Trash2, ShieldAlert } from "lucide-react";
import Barcode from "../Tooling/Barcode";
import { lineage, rollType, rollQcTone } from "../../data/inventoryData";

const num = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

function Node({ roll, current, onSelect }) {
  const t = rollType[roll.type] || { prefix: "?", color: "indigo" };
  return (
    <button
      type="button"
      className={`gn ${current ? "cur" : ""}`}
      onClick={() => !current && onSelect(roll.id)}
      aria-current={current ? "true" : undefined}
    >
      <span className={`gn-dot grad-${t.color}`}>{t.prefix}</span>
      <span className="gn-text">
        <b>{roll.id}</b>
        <small>{roll.description}</small>
      </span>
      <span className={`badge badge-${rollQcTone[roll.qc] || "blue"}`}>{roll.qc}</span>
    </button>
  );
}

function Level({ label, rolls, onSelect }) {
  return (
    <div className="gn-level">
      <small className="gn-label">{label}</small>
      <div className="gn-row">
        {rolls.map((r) => (
          <Node key={r.id} roll={r} current={false} onSelect={onSelect} />
        ))}
      </div>
      <ArrowDown size={18} className="gn-arrow" />
    </div>
  );
}

export default function Genealogy({ roll, rolls, onSelect, onEdit, onDelete, onHold }) {
  if (!roll) {
    return <p className="inv-note">Select a roll on the left to see where it came from.</p>;
  }

  const lin = lineage(rolls, roll.id);
  const downCount = lin.down.flat().length;
  const upCount = lin.up.flat().length;

  const info = [
    ["Type", roll.type],
    ["Weight", `${num(roll.kg)} kg`],
    ["Job", roll.job || "-"],
    ["Machine", roll.machine || "-"],
    ["Supplier batch", roll.supplierBatch || "-"],
    ["Location", roll.location || "-"],
  ];

  return (
    <div className="gn-panel">
      <Barcode value={roll.id} />

      <div className="gn-info">
        {info.map(([label, value]) => (
          <div key={label}>
            <small>{label}</small>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="gn-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onEdit}>
          <Pencil size={14} />
          Edit
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onDelete}>
          <Trash2 size={14} />
          Delete
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={onHold}>
          <ShieldAlert size={14} />
          {downCount > 0 ? `Hold this roll and ${downCount} downstream` : "Put on hold"}
        </button>
      </div>

      <div className="gn-chain">
        {lin.up.map((row, i) => (
          <Level key={`up${i}`} label={i === 0 ? "Started as" : "Made from"} rolls={row} onSelect={onSelect} />
        ))}

        <div className="gn-level">
          <small className="gn-label">This roll</small>
          <div className="gn-row">
            <Node roll={roll} current onSelect={onSelect} />
          </div>
          {lin.down.length > 0 && <ArrowDown size={18} className="gn-arrow" />}
        </div>

        {lin.down.map((row, i) => (
          <div className="gn-level" key={`down${i}`}>
            <small className="gn-label">Used to make</small>
            <div className="gn-row">
              {row.map((r) => (
                <Node key={r.id} roll={r} current={false} onSelect={onSelect} />
              ))}
            </div>
            {i < lin.down.length - 1 && <ArrowDown size={18} className="gn-arrow" />}
          </div>
        ))}
      </div>

      <p className="inv-note">
        {upCount === 0 && downCount === 0
          ? "This roll has no links yet. Edit it to say what it was made from."
          : `Backward trace: ${upCount} earlier roll${upCount === 1 ? "" : "s"}. Forward trace: ${downCount} later roll${downCount === 1 ? "" : "s"} or batch${downCount === 1 ? "" : "es"} would be affected if this one is defective.`}
      </p>
    </div>
  );
}