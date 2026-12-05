import { nextShipmentId, nextChallanNo } from "./dispatchData";
import { todayISO } from "../utils/dates";

const uid = () => Math.random().toString(36).slice(2, 7);
const line = (stage, at, note) => ({ id: `${at}${uid()}`, stage, at, note });

// Partial dispatch: any quantity up to what is ready and not already planned
export function planShipment(s, { orderId, qty, transporter, plannedFor }, at) {
  const sh = {
    id: nextShipmentId(s.shipments), orderId, qty: Number(qty), stage: "Planned", transporter, plannedFor,
    pickedBy: "", batch: "", cartons: 0, weightKg: 0, vehicle: "", driver: "", freight: 0, invoiceNo: "", challanNo: "",
    etaDate: "", receivedBy: "", shortQty: 0, deliveredOn: "",
    timeline: [line("Planned", at, `Planned for ${transporter}`)],
  };
  return { state: { ...s, shipments: [sh, ...s.shipments] }, shipment: sh };
}

// Moves one shipment to its next stage and writes a line in its tracking timeline
export function advance(s, id, nextStage, patch, note, at) {
  let challanNo = "";
  if (nextStage === "In transit") challanNo = nextChallanNo(s.shipments);
  return {
    ...s,
    shipments: s.shipments.map((x) =>
      x.id === id
        ? {
            ...x,
            ...patch,
            ...(challanNo ? { challanNo } : {}),
            ...(nextStage === "Delivered" ? { deliveredOn: todayISO() } : {}),
            stage: nextStage,
            timeline: [...x.timeline, line(nextStage, at, challanNo ? `${note}, challan ${challanNo}` : note)],
          }
        : x
    ),
  };
}

export const cancelShipment = (s, id) => ({ ...s, shipments: s.shipments.filter((x) => x.id !== id) });