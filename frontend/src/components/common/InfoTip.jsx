import { useEffect, useRef, useState } from "react";
import { Info } from "lucide-react";
import "./InfoTip.css";

export default function InfoTip({ text, title, align = "start" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("touchstart", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("touchstart", close);
    };
  }, [open]);

  return (
    <span className={`infotip ${open ? "open" : ""}`} ref={ref}>
      <button
        type="button"
        className="infotip-btn"
        aria-label="What does this mean?"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Info size={13} />
      </button>
      <span role="tooltip" className={`infotip-pop pop-${align}`}>
        {title && <strong>{title}</strong>}
        {text}
      </span>
    </span>
  );
}