import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, Trash2 } from "lucide-react";
import "./Modal.css";

const icons = { ok: CheckCircle2, delete: Trash2, warn: AlertTriangle };

export default function Toast({ toast, onDone }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDone, toast.kind === "warn" ? 5000 : 2600);
    return () => clearTimeout(timer);
  }, [toast, onDone]);

  if (!toast) return null;
  const Icon = icons[toast.kind] || CheckCircle2;

  return createPortal(
    <div className={`toast toast-${toast.kind || "ok"}`} role="status">
      <Icon size={18} />
      <span>{toast.text}</span>
    </div>,
    document.body
  );
}