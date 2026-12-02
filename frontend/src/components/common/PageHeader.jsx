import "./PageHeader.css";

export default function PageHeader({ icon: Icon, title, description, children }) {
  return (
    <div className="page-head">
      <div className="page-head-main">
        {Icon && (
          <span className="page-head-icon">
            <Icon size={22} />
          </span>
        )}
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
      </div>
      {children && <div className="page-head-actions">{children}</div>}
    </div>
  );
}