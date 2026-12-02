import InfoTip from "./InfoTip";
import "./Panel.css";

export default function Panel({ title, subtitle, help, action, children, className = "" }) {
  return (
    <section className={`panel ${className}`}>
      {(title || action) && (
        <header className="panel-head">
          <div>
            <h3>
              {title}
              {help && <InfoTip text={help} title={title} />}
            </h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action && <div className="panel-action">{action}</div>}
        </header>
      )}
      <div className="panel-body">{children}</div>
    </section>
  );
}