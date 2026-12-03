import { nextId } from "../utils/ids";

// Cost of one material line = (net kg + waste allowance kg) x rate
export const lineTotal = (m) =>
  (Number(m.netKg) + Number(m.allowanceKg)) * Number(m.rate);

const sumCost = (list) => list.reduce((s, l) => s + Number(l.cost), 0);

// All the numbers for one estimate
export function calcEstimate(est) {
  const material = est.materials.reduce((s, m) => s + lineTotal(m), 0);
  const process = sumCost(est.processes);
  const tooling = sumCost(est.tooling);
  const other = sumCost(est.others);
  const cost = material + process + tooling + other;

  const margin = Math.min(Math.max(Number(est.margin) || 0, 0), 90);
  const price = cost > 0 ? cost / (1 - margin / 100) : 0;
  const totalKg = est.materials.reduce(
    (s, m) => s + Number(m.netKg) + Number(m.allowanceKg),
    0
  );

  return {
    material,
    process,
    tooling,
    other,
    cost,
    price,
    profit: price - cost,
    totalKg,
    per1000: est.qty > 0 ? (price / est.qty) * 1000 : 0,
    costPerKg: totalKg > 0 ? cost / totalKg : 0,
    minPrice: cost > 0 ? cost / (1 - 0.05) : 0, // lowest safe price at 5% margin
  };
}

export const estimates = [
  {
    id: "EST-2026-0041",
    enquiry: "ENQ-2026-0041",
    customer: "ABC Foods",
    product: "Snack Pouch 180x250",
    qty: 100000,
    size: "180 x 250 mm",
    structure: "PET 12 + PE 78 micron",
    colours: 8,
    margin: 12,
    status: "Quoted",
    quotationId: "QUO-2026-0081",
    materials: [
      { id: "m1", name: "PET film", netKg: 1200, allowanceKg: 100, rate: 28 },
      { id: "m2", name: "PE film", netKg: 1500, allowanceKg: 120, rate: 30 },
      { id: "m3", name: "Printing ink", netKg: 45, allowanceKg: 5, rate: 505 },
      { id: "m4", name: "Adhesive", netKg: 35, allowanceKg: 4, rate: 250 },
    ],
    processes: [
      { id: "p1", name: "Printing", cost: 18000 },
      { id: "p2", name: "Lamination", cost: 15000 },
      { id: "p3", name: "Slitting", cost: 6000 },
      { id: "p4", name: "Pouching", cost: 22000 },
    ],
    tooling: [{ id: "t1", name: "Cylinder set (8 colours)", cost: 10000 }],
    others: [
      { id: "o1", name: "Labour", cost: 8000 },
      { id: "o2", name: "Electricity", cost: 5000 },
      { id: "o3", name: "Packing", cost: 4000 },
      { id: "o4", name: "Overhead", cost: 12000 },
    ],
  },
  {
    id: "EST-2026-0042",
    enquiry: "ENQ-2026-0042",
    customer: "XYZ Snacks",
    product: "Laminated Roll PET+PE",
    qty: 3800,
    size: "Roll width 600 mm",
    structure: "PET 12 + PE 60 micron",
    colours: 6,
    margin: 14,
    status: "Draft",
    quotationId: "",
    materials: [
      { id: "m1", name: "PET film", netKg: 1900, allowanceKg: 150, rate: 28 },
      { id: "m2", name: "PE film", netKg: 1700, allowanceKg: 130, rate: 30 },
      { id: "m3", name: "Printing ink", netKg: 30, allowanceKg: 4, rate: 505 },
      { id: "m4", name: "Adhesive", netKg: 28, allowanceKg: 3, rate: 250 },
    ],
    processes: [
      { id: "p1", name: "Printing", cost: 21000 },
      { id: "p2", name: "Lamination", cost: 17000 },
      { id: "p3", name: "Slitting", cost: 7500 },
      { id: "p4", name: "Pouching", cost: 0 },
    ],
    tooling: [{ id: "t1", name: "Cylinder set (6 colours)", cost: 12000 }],
    others: [
      { id: "o1", name: "Labour", cost: 9000 },
      { id: "o2", name: "Electricity", cost: 6500 },
      { id: "o3", name: "Packing", cost: 3500 },
      { id: "o4", name: "Overhead", cost: 11000 },
    ],
  },
  {
    id: "EST-2026-0043",
    enquiry: "ENQ-2026-0043",
    customer: "Sri Dairy",
    product: "Milk Pouch 500ml",
    qty: 250000,
    size: "140 x 200 mm",
    structure: "PE + barrier film",
    colours: 4,
    margin: 11,
    status: "Costed",
    quotationId: "",
    materials: [
      { id: "m1", name: "PE film", netKg: 3000, allowanceKg: 250, rate: 30 },
      { id: "m2", name: "Barrier film", netKg: 800, allowanceKg: 60, rate: 36 },
      { id: "m3", name: "Printing ink", netKg: 40, allowanceKg: 5, rate: 505 },
      { id: "m4", name: "Adhesive", netKg: 30, allowanceKg: 3, rate: 250 },
    ],
    processes: [
      { id: "p1", name: "Printing", cost: 24000 },
      { id: "p2", name: "Lamination", cost: 18000 },
      { id: "p3", name: "Slitting", cost: 9000 },
      { id: "p4", name: "Pouching", cost: 52000 },
    ],
    tooling: [{ id: "t1", name: "Cylinder set (4 colours)", cost: 16000 }],
    others: [
      { id: "o1", name: "Labour", cost: 14000 },
      { id: "o2", name: "Electricity", cost: 9000 },
      { id: "o3", name: "Packing", cost: 9500 },
      { id: "o4", name: "Overhead", cost: 18000 },
    ],
  },
];

// A new estimate starts with the usual process and cost lines at 0
export function blankEstimate(rows) {
  const stamp = Date.now();
  return {
    id: nextId(rows, "EST-2026-", 4),
    enquiry: "",
    customer: "",
    product: "",
    qty: 0,
    size: "",
    structure: "",
    colours: 1,
    margin: 12,
    status: "Draft",
    quotationId: "",
    materials: [],
    processes: ["Printing", "Lamination", "Slitting", "Pouching"].map((name, i) => ({
      id: `p${stamp}${i}`,
      name,
      cost: 0,
    })),
    tooling: [],
    others: ["Labour", "Electricity", "Packing", "Overhead"].map((name, i) => ({
      id: `o${stamp}${i}`,
      name,
      cost: 0,
    })),
  };
}