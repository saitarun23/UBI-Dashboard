import { Printer, XCircle, Check } from "lucide-react";
import Drawer from "../../components/common/Drawer";
import { stages, stageTone, nextLabel, fmtQty } from "../../data/dispatchData";
import { fmtShort } from "../../utils/dates";
import { fmtWhen } from "../../data/toolingData";
import { formatINR } from "../../data/dashboardData";

export default function ShipmentDrawer({ shipment, order, api, onClose }) {
  if (!shipment || !order) return null;
  const x = shipment;
  const si = stages.indexOf(x.stage);
  const dispatched = si >= 3;
  const byStage = Object.fromEntries(x.timeline.map((t) => [t.stage, t]));
  const out = byStage["In transit"];

  return (
    <Drawer
      open
      title={x.id}
      subtitle={`${order.customer} - ${fmtQty(x.qty, order.unit)}`}
      tone={stageTone[x.stage]}
      onClose={onClose}
      footer={
        <div className="dp-foot">
          {dispatched && (
            <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
              <Printer size={14} />
              Print challan
            </button>
          )}
          {x.stage === "Planned" && (
            <button type="button" className="btn btn-ghost dp-danger" onClick={() => api.onCancel(x)}>
              <XCircle size={14} />
              Cancel shipment
            </button>
          )}
        </div>
      }
    >
      {nextLabel[x.stage] && (
        <button type="button" className="btn btn-primary dp-next" onClick={() => api.onNext(x)}>
          {nextLabel[x.stage]}
        </button>
      )}

      {/* Tracking timeline */}
      <ol className="dp-track">
        {stages.map((s, i) => {
          const t = byStage[s];
          return (
            <li key={s} className={i < si ? "done" : i === si ? "now" : ""}>
              <i className={i <= si ? `grad-${stageTone[s]}` : ""}>{i < si || (i === si && s === "Delivered") ? <Check size={11} /> : null}</i>
              <div>
                <b>{s}</b>
                {t ? (
                  <>
                    <small>{fmtWhen(t.at)}</small>
                    {t.note && <span>{t.note}</span>}
                  </>
                ) : (
                  <small>Waiting</small>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {x.shortQty > 0 && (
        <div className="dp-short">
          <b>Delivery discrepancy:</b> the customer received {fmtQty(x.shortQty, order.unit)} less than we sent. Raise it with Quality as a complaint.
        </div>
      )}

      {/* The delivery challan, drawn like the paper document */}
      <div className="dp-paper">
        <header>
          <div>
            <h4>DELIVERY CHALLAN</h4>
            <small>Packaging Factory, Plant 01</small>
          </div>
          <div className="dp-paper-no">
            <b>{x.challanNo || "DRAFT"}</b>
            <small>{out ? fmtWhen(out.at) : "Not dispatched yet"}</small>
          </div>
        </header>

        <div className="dp-paper-grid">
          <div>
            <small>Deliver to</small>
            <b>{order.customer}</b>
            <span>{order.address}</span>
          </div>
          <div>
            <small>References</small>
            <span>Sales order: <b>{order.id}</b></span>
            <span>Invoice: <b>{x.invoiceNo || "-"}</b></span>
            <span>Shipment: <b>{x.id}</b></span>
          </div>
        </div>

        <table>
          <thead>
            <tr><th>Item</th><th>Batch</th><th>Cartons</th><th>Quantity</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>{order.product}</td>
              <td>{x.batch || "-"}</td>
              <td>{x.cartons || "-"}</td>
              <td>{fmtQty(x.qty, order.unit)}</td>
            </tr>
          </tbody>
        </table>

        <div className="dp-paper-grid">
          <div>
            <small>Transport</small>
            <span>{x.transporter}</span>
            <span>Vehicle: <b>{x.vehicle || "-"}</b></span>
            <span>Driver: <b>{x.driver || "-"}</b></span>
          </div>
          <div>
            <small>Load</small>
            <span>Weight: <b>{x.weightKg ? `${x.weightKg} kg` : "-"}</b></span>
            <span>Freight: <b>{x.freight ? formatINR(x.freight) : "-"}</b></span>
            <span>Expected: <b>{x.etaDate ? fmtShort(x.etaDate) : "-"}</b></span>
          </div>
        </div>

        <footer>
          <div><i />Dispatched by</div>
          <div><i />Received by{x.receivedBy ? `: ${x.receivedBy}` : ""}</div>
        </footer>
      </div>
    </Drawer>
  );
}