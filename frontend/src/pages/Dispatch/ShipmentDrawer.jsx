import { Pencil, Trash2, FileText } from "lucide-react";
import Drawer from "../../components/common/Drawer";
import { shipStages, stageTone, prioBadge } from "../../data/dispatchData";
import { fmtShort } from "../../utils/dates";
import { fmtWhen } from "../../data/toolingData";
import { formatINR } from "../../data/dashboardData";

const num = (v) => Number(v || 0).toLocaleString("en-IN");

// Plain-language help and the next button for each stage
function guide(s) {
  switch (s.stage) {
    case "Planned":
      return { text: "These goods are reserved for this shipment. The warehouse picks the cartons and puts them in a loading bay.", btn: { key: "pick", label: "Pick the goods" } };
    case "Picked":
      return { text: "The goods are in the loading bay. Pack the cartons, check the labels and make the packing list.", btn: { key: "pack", label: "Pack and label" } };
    case "Packed":
      return { text: "Ready to leave. Enter the vehicle and driver. This creates the delivery challan and frees the bay.", btn: { key: "dispatch", label: "Dispatch" } };
    case "Dispatched":
      return { text: "The truck is on the road. When the customer receives the goods, record the delivery.", btn: { key: "deliver", label: "Record delivery" } };
    default:
      return {
        text: s.discrepancy > 0
          ? `Delivered, but ${num(s.discrepancy)} units were short. Check with the customer, and raise a complaint in Quality if needed.`
          : "Delivered in full. This shipment is complete.",
        btn: null,
      };
  }
}

export default function ShipmentDrawer({ ship, api, onClose }) {
  if (!ship) return null;
  const s = ship;
  const si = shipStages.indexOf(s.stage);
  const g = guide(s);

  const info = [
    ["Customer", s.customer],
    ["Sales order", s.soId],
    ["Product", s.product],
    ["Quantity", `${num(s.qty)} units`],
    ["Cartons", `${num(s.cartons)} (${num(s.perCarton)} each)`],
    ["Destination", s.destination],
    ["Transporter", s.transporter],
    ["Expected delivery", fmtShort(s.expectedDate)],
    ["Freight", formatINR(Math.round(Number(s.freight) || 0))],
  ];
  if (si >= 1) info.push(["Batch or roll", s.batch || "-"], ["Picked from", s.location || "-"], ["Weight", s.weightKg ? `${num(s.weightKg)} kg` : "-"]);
  if (si >= 1 && s.bay) info.push(["Loading bay", s.bay]);
  if (si >= 2) info.push(["Packing list", s.packingList || "-"], ["Packed by", s.packedBy || "-"]);
  if (si >= 3) info.push(["Delivery challan", s.challanNo || "-"], ["Invoice", s.invoiceNo || "Not entered"], ["Vehicle", s.vehicle || "-"], ["Driver", s.driver || "-"], ["Dispatched", fmtWhen(s.dispatchedAt)]);
  if (si >= 4) info.push(["Delivered", fmtWhen(s.deliveredAt)], ["Received by", s.receivedBy || "-"], ["Quantity received", `${num(s.deliveredQty)} units`], ["Proof of delivery", s.podRef || "-"]);

  return (
    <Drawer
      open
      title={s.id}
      subtitle={`${s.customer} - ${s.destination}`}
      tone={stageTone[s.stage]}
      onClose={onClose}
      footer={
        <div className="dp-foot">
          {s.challanNo && (
            <button type="button" className="btn btn-primary" onClick={api.onChallan}>
              <FileText size={14} />
              Delivery challan
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={api.onEdit}>
            <Pencil size={14} />
            Edit
          </button>
          <button type="button" className="btn btn-ghost dp-danger" onClick={api.onDelete}>
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      }
    >
      <ol className="dp-stepper">
        {shipStages.map((st, i) => (
          <li key={st} className={i === si ? "now" : ""}>
            <i className={i <= si ? `grad-${stageTone[st]}` : ""} />
            <span>{st}</span>
          </li>
        ))}
      </ol>

      <div className="dp-guide">
        <p>{g.text}</p>
        {g.btn && (
          <div className="dp-guide-btns">
            <button type="button" className="btn btn-primary" onClick={() => api.onStep(g.btn.key)}>
              {g.btn.label}
            </button>
          </div>
        )}
      </div>

      <span className={`badge badge-${prioBadge[s.priority] || "blue"}`}>{s.priority} priority</span>

      <dl className="dp-info">
        {info.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      {s.remarks && (
        <div className="dp-sec">
          <h4>Delivery remarks</h4>
          <p className="dp-note">{s.remarks}</p>
        </div>
      )}

      <div className="dp-sec">
        <h4>History</h4>
        <ul className="dp-hist">
          {s.history.map((h) => (
            <li key={h.id}>
              <span>{h.text}</span>
              <small>{fmtWhen(h.at)}</small>
            </li>
          ))}
        </ul>
      </div>
    </Drawer>
  );
}