import "./StepFlow.css";

export default function StepFlow({ steps, activeId, onSelect, compact = false }) {
  return (
    <ol className={`stepflow ${compact ? "compact" : ""}`}>
      {steps.map((s, i) => {
        const Icon = s.icon;
        const active = s.id === activeId;
        return (
          <li key={s.id}>
            <button
              type="button"
              className={`step ${active ? `active grad-${s.color}` : ""}`}
              onClick={() => onSelect(s.id)}
              aria-current={active ? "step" : undefined}
            >
              <span className="step-top">
                <span className={`step-icon ${active ? "" : `grad-${s.color}`}`}>
                  <Icon size={18} />
                </span>
                <span className="step-num">Step {i + 1}</span>
                <span className="step-count">{s.count}</span>
              </span>
              <strong>{s.title}</strong>
              <span className="step-text">{s.text}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}