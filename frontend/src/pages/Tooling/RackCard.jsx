import {
  Plus,
  Pencil,
  Trash2,
  ArrowUpFromLine,
  ArrowDownToLine,
  MapPin,
  Factory,
  Palette,
} from "lucide-react";
import { setHealth, colourHex, stageTone, fmtWhen } from "../../data/toolingData";

export default function RackCard({
  set,
  onOpenCylinder,
  onAddCylinder,
  onIssue,
  onReturn,
  onEdit,
  onDelete,
}) {
  const health = setHealth(set);
  const cylinders = set.cylinders || [];
  const hasIssued = cylinders.some((c) => c.status === "Issued");
  const ready = cylinders.filter((c) => c.status === "Available").length;
  const used = cylinders.reduce((hi, c) => Math.max(hi, Number(c.usage) || 0), 0);

  return (
    <article className="rack">
      <header className={`rack-head grad-${health.tone}`}>
        <div className="rack-titles">
          <b className="rack-id">{set.id}</b>
          <h4 title={set.product}>{set.product}</h4>
          <p>{set.customer}</p>
        </div>
        <span className="rack-pill">{health.label}</span>
      </header>

      <div className="rack-body">
        <div className="rack-meta">
          <span>
            <Palette size={13} />
            Artwork {set.artworkVersion || "-"}
          </span>
          <span>
            <MapPin size={13} />
            {set.location}
          </span>
          <span>{set.ownership} owned</span>
          <span>Used {used} times</span>
        </div>

        {set.issue && hasIssued && (
          <div className="rack-issue">
            <Factory size={18} />
            <span>
              <strong>
                On {set.issue.machine} for {set.issue.jobId}
              </strong>
              <small>
                Fitted {fmtWhen(set.issue.issuedAt)}. Received by {set.issue.receivedBy}.
              </small>
            </span>
          </div>
        )}

        <div className="slots">
          {cylinders.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`slot st-${stageTone[c.status] || "indigo"}`}
              onClick={() => onOpenCylinder(c.id)}
              title={`${c.id} - ${c.colour} - ${c.status}`}
              aria-label={`${c.colour} cylinder ${c.id}, ${c.status}`}
            >
              <span
                className="slot-cyl"
                style={{ backgroundColor: colourHex[c.colour] || "#a855f7" }}
              />
              <b>{c.colour}</b>
              <small>{c.id.slice(-4)}</small>
              <em>{c.status}</em>
            </button>
          ))}

          <button
            type="button"
            className="slot slot-add"
            onClick={onAddCylinder}
            aria-label="Add a cylinder to this set"
          >
            <span className="slot-plus">
              <Plus size={20} />
            </span>
            <b>Add</b>
            <small>colour</small>
          </button>
        </div>

        <p className="rack-count">
          {ready} of {cylinders.length} cylinders ready to use
        </p>
      </div>

      <footer className="rack-foot">
        {hasIssued ? (
          <button type="button" className="btn btn-primary btn-sm" onClick={onReturn}>
            <ArrowDownToLine size={15} />
            Return set
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-sm" onClick={onIssue}>
            <ArrowUpFromLine size={15} />
            Issue set
          </button>
        )}
        <button type="button" className="btn btn-ghost btn-sm" onClick={onEdit}>
          <Pencil size={14} />
          Edit
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onDelete}>
          <Trash2 size={14} />
          Delete
        </button>
      </footer>
    </article>
  );
}