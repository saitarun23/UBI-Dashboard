import { Pencil, Trash2 } from "lucide-react";
import "./RecordCard.css";

export default function RecordCard({
  color = "violet",
  icon: Icon,
  title,
  subtitle,
  pill,
  fields = [],
  progress,
  onEdit,
  onDelete,
}) {
  return (
    <article className="rc">
      <header className={`rc-head grad-${color}`}>
        <span className="rc-avatar">
          <Icon size={20} />
        </span>
        <div className="rc-titles">
          <h4 title={title}>{title}</h4>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {pill && <span className="rc-pill">{pill}</span>}
      </header>

      <div className="rc-body">
        <dl className="rc-fields">
          {fields.map((f) => {
            const FieldIcon = f.icon;
            return (
              <div className="rc-field" key={f.label}>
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
            <div className="rc-progress-top">
              <span>{progress.label}</span>
              <b>{progress.value}%</b>
            </div>
            <div className="rc-bar">
              <div
                className={`rc-bar-fill grad-${color}`}
                style={{ width: `${progress.value}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {(onEdit || onDelete) && (
        <footer className="rc-foot">
          {onEdit && (
            <button type="button" className="rc-btn" onClick={onEdit}>
              <Pencil size={14} />
              Edit
            </button>
          )}
          {onDelete && (
            <button type="button" className="rc-btn danger" onClick={onDelete}>
              <Trash2 size={14} />
              Delete
            </button>
          )}
        </footer>
      )}
    </article>
  );
}