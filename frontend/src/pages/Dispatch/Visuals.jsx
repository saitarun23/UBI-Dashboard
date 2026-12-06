import { Truck } from "lucide-react";
import { routeProgress } from "../../data/dispatchData";

const num = (v) => Number(v || 0).toLocaleString("en-IN");

// One loading bay. The truck's cargo area is a grid of carton squares.
export function TruckBay({ bay, ship, onOpen }) {
  if (!ship) {
    return (
      <div className="dp-bay free">
        <span className="dp-bay-head">
          <b>{bay}</b>
          <span className="dp-free">Free</span>
        </span>
        <span className="dp-cargo-empty">No truck is loading here</span>
      </div>
    );
  }

  const scale = Math.max(1, Math.ceil(ship.cartons / 80));
  const count = Math.ceil(ship.cartons / scale);
  const cols = count > 40 ? 10 : count > 16 ? 8 : 6;
  const packed = ship.stage === "Packed";

  return (
    <button type="button" className="dp-bay" onClick={onOpen}>
      <span className="dp-bay-head">
        <b>{bay}</b>
        <span className={`badge badge-${packed ? "green" : "purple"}`}>{packed ? "Packed" : "Picked"}</span>
      </span>

      <span className="dp-truck">
        <span className="dp-cargo" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {Array.from({ length: count }, (_, i) => (
            <i key={i} className={packed ? "packed" : "picked"} />
          ))}
        </span>
        <span className="dp-cab">
          <span />
        </span>
        <span className="dp-wheel w1" />
        <span className="dp-wheel w2" />
        <span className="dp-wheel w3" />
      </span>

      <span className="dp-bay-foot">
        <strong>{ship.customer}</strong>
        <small>
          {ship.id} - {num(ship.cartons)} cartons{scale > 1 ? ` (1 square = ${scale})` : ""}
        </small>
      </span>
    </button>
  );
}

// A road from the plant to the destination with a small truck on it
export function RouteBar({ ship, now }) {
  const { pct, late } = routeProgress(ship, now);
  return (
    <span className={`dp-route ${late ? "late" : ""}`}>
      <span className="dp-route-end">Plant</span>
      <span className="dp-route-line">
        <i style={{ width: `${pct}%` }} />
        <b style={{ left: `${pct}%` }}>
          <Truck size={15} />
        </b>
      </span>
      <span className="dp-route-end">{ship.destination}</span>
    </span>
  );
}

// Where the units of one sales order are right now
export function StackBar({ sum }) {
  const total = Math.max(1, sum.ordered);
  const parts = [
    { k: "dispatched", v: sum.dispatched, label: "Dispatched" },
    { k: "planned", v: sum.planned, label: "In a shipment" },
    { k: "available", v: sum.available, label: "Ready to plan" },
    { k: "pending", v: sum.pending, label: "Not ready yet" },
  ];
  return (
    <>
      <span className="dp-stack" aria-hidden="true">
        {parts.map((p) =>
          p.v > 0 ? <i key={p.k} className={`s-${p.k}`} style={{ width: `${(p.v / total) * 100}%` }} title={`${p.label}: ${num(p.v)}`} /> : null
        )}
      </span>
      <span className="dp-legend">
        {parts.map((p) => (
          <span key={p.k}>
            <i className={`s-${p.k}`} />
            {p.label} <b>{num(p.v)}</b>
          </span>
        ))}
      </span>
    </>
  );
}