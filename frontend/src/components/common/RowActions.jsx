import { Pencil, Trash2 } from "lucide-react";
import "./RowActions.css";

export default function RowActions({ onEdit, onDelete }) {
  return (
    <div className="row-actions">
      <button type="button" className="icon-action" onClick={onEdit} title="Edit this record" aria-label="Edit">
        <Pencil size={15} />
      </button>
      <button type="button" className="icon-action danger" onClick={onDelete} title="Delete this record" aria-label="Delete">
        <Trash2 size={15} />
      </button>
    </div>
  );
}