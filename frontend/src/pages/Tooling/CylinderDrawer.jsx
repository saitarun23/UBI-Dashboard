import Drawer from "../../components/common/Drawer";
import { stageTone, stageText } from "../../data/toolingData";
import { formatINR } from "../../data/dashboardData";
import { StageTrack } from "./Lifecycle";
import Barcode from "./Barcode";

export default function CylinderDrawer({ set, cyl, onClose, onMove, onEdit, onDelete }) {
  if (!set || !cyl) return null;

  const info = [
    ["Set", set.id],
    ["Customer", set.customer],
    ["Product", set.product],
    ["Artwork version", set.artworkVersion || "-"],
    ["Colour", cyl.colour],
    ["Cylinder number", `${cyl.number} of ${set.cylinders.length}`],
    ["Diameter", `${set.diameter} mm`],
    ["Repeat (circumference)", `${set.repeat} mm`],
    ["Face width", `${set.faceWidth} mm`],
    ["Engraving", cyl.engraving || "-"],
    ["Engraving vendor", set.engravingVendor || "-"],
    ["Plating vendor", set.platingVendor || "-"],
    ["Cost", formatINR(Math.round(Number(cyl.cost) || 0))],
    ["Ownership", `${set.ownership} owned`],
    ["Storage", set.location],
    ["Condition", cyl.condition],
    ["Times used", String(cyl.usage)],
  ];

  const footer = (
    <>
      {cyl.status === "In making" && (
        <button type="button" className="btn btn-primary" onClick={() => onMove("Inspection")}>
          Send for inspection
        </button>
      )}
      {cyl.status === "Inspection" && (
        <>
          <button type="button" className="btn btn-primary" onClick={() => onMove("Available")}>
            Approve: ready for use
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => onMove("In making")}>
            Back to making
          </button>
        </>
      )}
      {cyl.status === "Available" && (
        <>
          <button type="button" className="btn btn-ghost" onClick={() => onMove("Repair")}>
            Send to repair
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => onMove("Retired")}>
            Retire
          </button>
        </>
      )}
      {cyl.status === "Repair" && (
        <>
          <button type="button" className="btn btn-primary" onClick={() => onMove("Inspection")}>
            Repaired: inspect again
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => onMove("Retired")}>
            Retire
          </button>
        </>
      )}
      {cyl.status === "Retired" && (
        <button type="button" className="btn btn-ghost" onClick={() => onMove("Inspection")}>
          Bring back to inspection
        </button>
      )}
      <button type="button" className="btn btn-ghost" onClick={onEdit}>
        Edit
      </button>
      <button
        type="button"
        className="btn btn-ghost"
        onClick={onDelete}
        disabled={cyl.status === "Issued"}
      >
        Delete
      </button>
    </>
  );

  return (
    <Drawer
      open
      tone={stageTone[cyl.status] || "indigo"}
      title={`${cyl.colour} cylinder`}
      subtitle={`${cyl.id} - ${cyl.status}`}
      onClose={onClose}
      footer={footer}
    >
      <section className="cd-sec">
        <h4>Where is it in its life?</h4>
        <StageTrack current={cyl.status} />
        <p className="cd-note">{stageText[cyl.status]}</p>
        {cyl.status === "Issued" && (
          <p className="cd-note warn">
            This cylinder is on a machine. Return the whole set from its rack card first.
          </p>
        )}
      </section>

      <section className="cd-sec">
        <h4>Label</h4>
        <Barcode value={cyl.id} />
      </section>

      <section className="cd-sec">
        <h4>Details</h4>
        <div className="cd-info">
          {info.map(([label, value]) => (
            <div key={label}>
              <small>{label}</small>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      </section>
    </Drawer>
  );
}