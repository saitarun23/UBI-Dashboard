import { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { workflowSteps, colourGuide, iconGuide } from "../../data/workflow";
import "./WorkflowGuide.css";

export default function WorkflowGuide() {
  const [open, setOpen] = useState(true);

  return (
    <section className="guide">
      <button
        type="button"
        className="guide-head"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className="guide-title">
          <span className="guide-book">
            <BookOpen size={18} />
          </span>
          <span>
            <strong>How this business works</strong>
            <em>From a customer enquiry to money in the bank. Click a step to open it.</em>
          </span>
        </span>
        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {open && (
        <div className="guide-body">
          <ol className="guide-steps">
            {workflowSteps.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={s.id}>
                  <Link to={s.path} className="guide-step">
                    <span className="guide-num">Step {i + 1}</span>
                    <span className="guide-icon">
                      <Icon size={20} />
                    </span>
                    <strong>{s.title}</strong>
                    {/* <span className="guide-text">{s.text}</span> */}
                  </Link>
                </li>
              );
            })}
          </ol>

          {/* <div>
            <p className="guide-sub">What the colours mean</p>
            <div className="legend-grid">
              {colourGuide.map((c) => (
                <div className="legend-item" key={c.label}>
                  <i className={`dot dot-${c.tone}`} />
                  <span>
                    <b>{c.label}</b>
                    {c.text}
                  </span>
                </div>
              ))}
            </div>
          </div> */}

          <div>
            <p className="guide-sub">What the icons mean</p>
            <div className="legend-grid">
              {iconGuide.map((g) => {
                const Icon = g.icon;
                return (
                  <div className="legend-item" key={g.label}>
                    <span className="legend-ico">
                      <Icon size={16} />
                    </span>
                    <span>
                      <b>{g.label}</b>
                      {g.text}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}