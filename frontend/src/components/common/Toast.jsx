import { useEffect } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, Trash2 } from "lucide-react";
import "./Modal.css";

export default function Toast({ toast, onDone }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDone, 2600);
    return () => clearTimeout(timer);
  }, [toast, onDone]);

  if (!toast) return null;
  const Icon = toast.kind === "delete" ? Trash2 : CheckCircle2;

  return createPortal(
    <div className={`toast toast-${toast.kind || "ok"}`} role="status">
      <Icon size={18} />
      <span>{toast.text}</span>
    </div>,
    document.body
  );
}