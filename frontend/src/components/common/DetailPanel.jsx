import { X, Check, ArrowRight, Pencil, Trash2, XCircle } from "lucide-react";
import "./DetailPanel.css";

export default function DetailPanel({
  color = "violet",
  icon: Icon,
  title,
  subtitle,
  pill,
  fields = [],
  progress,
  flow,
  status,
  onAdvance,
  onLose,
  onEdit,
  onDelete,
  onClose,
}) {
  const index = flow ? flow.indexOf(status) : -1;
  const next = flow && index > -1 ? flow[index + 1] : null;

  return (
    <aside className="dp">
      <header className={`dp-head grad-${color}`}>
        <span className="dp-avatar">
          <Icon size={20} />
        </span>
        <div className="dp-titles">
          <h4 title={title}>{title}</h4>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <button type="button" className="dp-close" onClick={onClose} aria-label="Close details">
          <X size={16} />
        </button>
      </header>

      <div className="dp-body">
        {pill && <span className="dp-pill">{pill}</span>}

        {flow && (
          <ol className="dp-flow">
            {flow.map((s, i) => (
              <li key={s} className={i < index ? "done" : i === index ? "current" : ""}>
                <span className="dp-dot">{i < index ? <Check size={12} /> : i + 1}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        )}

        <dl className="dp-fields">
          {fields.map((f) => {
            const FieldIcon = f.icon;
            return (
              <div className="dp-field" key={f.label}>
                <dt>
                  <FieldIcon size={13} />
                  {f.label}
                </dt>
                <dd>{f.value}</dd>
              </div>
            );
          })}
        </dl>

        {progress && (
          <div>
            <div className="dp-progress-top">
              <span>{progress.label}</span>
              <b>{progress.value}%</b>
            </div>
            <div className="dp-bar">
              <div className={`dp-bar-fill grad-${color}`} style={{ width: `${progress.value}%` }} />
            </div>
          </div>
        )}

        <div className="dp-actions">
          {next && (
            <button type="button" className="btn btn-primary" onClick={onAdvance}>
              <ArrowRight size={15} />
              Move to {next}
            </button>
          )}
          {onLose && (
            <button type="button" className="btn btn-ghost" onClick={onLose}>
              <XCircle size={15} />
              Mark as lost
            </button>
          )}
          <div className="dp-row">
            <button type="button" className="btn btn-ghost" onClick={onEdit}>
              <Pencil size={15} />
              Edit
            </button>
            <button type="button" className="btn btn-danger" onClick={onDelete}>
              <Trash2 size={15} />
              Delete
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}