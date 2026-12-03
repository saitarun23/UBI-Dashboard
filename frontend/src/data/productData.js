import { nextId } from "../utils/ids";

export const categories = ["Snack pouch", "Milk pouch", "Pickle pouch", "Laminated roll", "Other"];
export const pouchTypes = ["3-side seal pouch", "Stand-up pouch", "Pillow pouch", "Roll (no pouch)"];
export const printMethods = ["Rotogravure", "Flexographic"];
export const processList = ["Extrusion", "Printing", "Lamination", "Slitting", "Pouching", "Packing"];
export const artworkStatuses = ["Draft", "Sent to customer", "Approved", "Rejected", "Superseded"];
export const uoms = ["kg", "nos", "m"];

// Material cost of 1,000 units, including the expected wastage
export const bomCostPer1000 = (bom) =>
  (bom || []).reduce(
    (sum, l) => sum + Number(l.qty) * (1 + Number(l.wastage || 0) / 100) * Number(l.rate || 0),
    0
  );

export const products = [
  {
    id: "PRD-000125",
    name: "ABC Foods Snack Pouch",
    customer: "ABC Foods",
    category: "Snack pouch",
    pouchType: "3-side seal pouch",
    size: "180 x 250 mm",
    structure: "PET 12 + PE 78 micron",
    colours: 8,
    printMethod: "Rotogravure",
    lamination: "Dry lamination",
    packing: "Carton of 1,000 pouches",
    status: "Approved",
    bom: [
      { id: "b1", material: "PET film 12 micron", code: "RM-PET-012", qty: 12, uom: "kg", wastage: 8, process: "Printing", rate: 28 },
      { id: "b2", material: "PE film 78 micron", code: "RM-PE-078", qty: 15, uom: "kg", wastage: 8, process: "Lamination", rate: 30 },
      { id: "b3", material: "Printing ink (8 colour mix)", code: "INK-MIX-008", qty: 0.45, uom: "kg", wastage: 11, process: "Printing", rate: 505 },
      { id: "b4", material: "Adhesive", code: "ADH-DRY-001", qty: 0.35, uom: "kg", wastage: 11, process: "Lamination", rate: 250 },
      { id: "b5", material: "Packing carton", code: "PKG-CTN-001", qty: 1, uom: "nos", wastage: 0, process: "Packing", rate: 25 },
    ],
    artwork: [
      { id: "a1", version: "V1", date: "02 Oct", status: "Superseded", colours: 8, file: "ABC_Snack_V1.pdf", notes: "First design from customer" },
      { id: "a2", version: "V2", date: "12 Oct", status: "Approved", colours: 8, file: "ABC_Snack_V2.pdf", notes: "Logo colour corrected, customer signed off" },
    ],
  },
  {
    id: "PRD-000126",
    name: "XYZ Snacks Laminated Roll",
    customer: "XYZ Snacks",
    category: "Laminated roll",
    pouchType: "Roll (no pouch)",
    size: "Roll width 600 mm",
    structure: "PET 12 + PE 60 micron",
    colours: 6,
    printMethod: "Rotogravure",
    lamination: "Dry lamination",
    packing: "Rolls on core, 4 rolls per pallet",
    status: "Draft",
    bom: [
      { id: "b1", material: "PET film 12 micron", code: "RM-PET-012", qty: 500, uom: "kg", wastage: 8, process: "Printing", rate: 28 },
      { id: "b2", material: "PE film 60 micron", code: "RM-PE-060", qty: 447, uom: "kg", wastage: 8, process: "Lamination", rate: 30 },
      { id: "b3", material: "Printing ink (6 colour mix)", code: "INK-MIX-006", qty: 8, uom: "kg", wastage: 13, process: "Printing", rate: 505 },
      { id: "b4", material: "Adhesive", code: "ADH-DRY-001", qty: 7.5, uom: "kg", wastage: 10, process: "Lamination", rate: 250 },
    ],
    artwork: [
      { id: "a1", version: "V1", date: "20 Nov", status: "Sent to customer", colours: 6, file: "XYZ_Roll_V1.pdf", notes: "Waiting for customer reply" },
    ],
  },
  {
    id: "PRD-000127",
    name: "Sri Dairy Milk Pouch 500ml",
    customer: "Sri Dairy",
    category: "Milk pouch",
    pouchType: "Pillow pouch",
    size: "140 x 200 mm",
    structure: "PE + barrier film",
    colours: 4,
    printMethod: "Flexographic",
    lamination: "No lamination",
    packing: "Bundle of 100 pouches",
    status: "Draft",
    bom: [
      { id: "b1", material: "PE film", code: "RM-PE-070", qty: 12, uom: "kg", wastage: 8, process: "Extrusion", rate: 30 },
      { id: "b2", material: "Barrier film", code: "RM-BAR-010", qty: 3.2, uom: "kg", wastage: 7, process: "Lamination", rate: 36 },
    ],
    artwork: [],
  },
  {
    id: "PRD-000128",
    name: "Green Valley Pickle Pouch 200g",
    customer: "Green Valley Pickles",
    category: "Pickle pouch",
    pouchType: "Stand-up pouch",
    size: "130 x 180 mm",
    structure: "PET 12 + PE 90 micron",
    colours: 5,
    printMethod: "Rotogravure",
    lamination: "Dry lamination",
    packing: "Carton of 500 pouches",
    status: "Approved",
    bom: [
      { id: "b1", material: "PET film 12 micron", code: "RM-PET-012", qty: 10, uom: "kg", wastage: 8, process: "Printing", rate: 28 },
      { id: "b2", material: "PE film 90 micron", code: "RM-PE-090", qty: 18, uom: "kg", wastage: 8, process: "Lamination", rate: 30 },
      { id: "b3", material: "Printing ink (5 colour mix)", code: "INK-MIX-005", qty: 0.3, uom: "kg", wastage: 11, process: "Printing", rate: 505 },
      { id: "b4", material: "Adhesive", code: "ADH-DRY-001", qty: 0.3, uom: "kg", wastage: 11, process: "Lamination", rate: 250 },
    ],
    artwork: [
      { id: "a1", version: "V1", date: "05 Nov", status: "Approved", colours: 5, file: "GVP_Pickle_V1.pdf", notes: "Approved by customer by email" },
    ],
  },
];

// A new product starts empty. The code (PRD-000129 and so on) is made for you.
export function blankProduct(rows) {
  return {
    id: nextId(rows, "PRD-", 6),
    name: "",
    customer: "",
    category: "Snack pouch",
    pouchType: "3-side seal pouch",
    size: "",
    structure: "",
    colours: 1,
    printMethod: "Rotogravure",
    lamination: "Dry lamination",
    packing: "",
    status: "Draft",
    bom: [],
    artwork: [],
  };
}