import {
  PackagePlus,
  ArrowUpFromLine,
  ArrowLeftRight,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import Drawer from "../../components/common/Drawer";
import { fillInfo, zoneById, lotSpaceOf } from "../../data/inventoryData";
import { fmtShort } from "../../utils/dates";

const tone = { empty: "indigo", low: "cyan", mid: "green", high: "yellow", full: "orange", over: "rose" };
const num = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export default function BinDrawer({
  bin,
  usage,
  byId,
  onClose,
  onReceive,
  onIssue,
  onTransfer,
  onAdjust,
  onToggleHold,
}) {
  if (!bin) return null;

  const zone = zoneById[bin.zone];
  const u = usage[bin.id] || { used: 0, lots: [] };
  const f = fillInfo(u.used, bin.capacity);
  const free = Math.max(0, bin.capacity - u.used);

  const footer = (
    <button type="button" className="btn btn-primary" onClick={() => onReceive(bin.id)}>
      <PackagePlus size={16} />
      Receive material into this bin
    </button>
  );

  return (
    <Drawer
      open
      tone={tone[f.key] || "indigo"}
      title={`Bin ${bin.id}`}
      subtitle={`${zone ? zone.name : ""} - Rack ${bin.rack}, level ${bin.level}, bay ${bin.bay}`}
      onClose={onClose}
      footer={footer}
    >
      <div className="bd-sum">
        <div>
          <small>Filled</small>
          <strong>{Math.round(f.pct)}%</strong>
        </div>
        <div>
          <small>Positions used</small>
          <strong>
            {u.used.toFixed(1)} of {bin.capacity}
          </strong>
        </div>
        <div>
          <small>Free</small>
          <strong>{free.toFixed(1)}</strong>
        </div>
      </div>

      {u.lots.length === 0 ? (
        <p className="inv-note">This bin is empty. Use the button below to receive material into it.</p>
      ) : (
        <section>
          <h4 className="bd-title">Stock in this bin</h4>
          <div className="bd-lots">
            {u.lots.map((l) => {
              const item = byId[l.itemId];
              const held = l.status !== "Available";
              return (
                <article key={l.id} className={`lot ${held ? "held" : ""}`}>
                  <div className="lot-top">
                    <div>
                      <strong>{item ? item.name : l.itemId}</strong>
                      <small>
                        {l.id} - batch {l.batch}
                      </small>
                    </div>
                    <span className={`badge badge-${held ? "red" : "green"}`}>{l.status}</span>
                  </div>

                  <div className="lot-qty">
                    <b>{num(l.qty)}</b> {item ? item.uom : ""}
                    <span>({lotSpaceOf(item, l.qty).toFixed(1)} positions)</span>
                  </div>

                  <p className="lot-meta">
                    {l.supplier} - received {fmtShort(l.receivedOn)}
                    {l.grn ? ` - ${l.grn}` : ""}
                  </p>

                  {held && (
                    <p className="lot-warn">
                      On hold. It cannot be issued until QC releases it.
                    </p>
                  )}

                  <div className="lot-actions">
                    <button type="button" className="btn btn-ghost btn-sm" disabled={held} onClick={() => onIssue(l.id)}>
                      <ArrowUpFromLine size={14} />
                      Issue
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => onTransfer(l.id)}>
                      <ArrowLeftRight size={14} />
                      Move
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => onAdjust(l.id)}>
                      <Scale size={14} />
                      Count
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => onToggleHold(l.id)}>
                      {held ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                      {held ? "Release" : "Quarantine"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </Drawer>
  );
}