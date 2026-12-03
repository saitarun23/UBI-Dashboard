import { estimates as seedEstimates, blankEstimate } from "../data/estimationData";

const KEY = "erp.estimates";
const round = (n) => Math.round(n * 100) / 100;

function readList() {
  try {
    const saved = localStorage.getItem(KEY);
    const parsed = saved ? JSON.parse(saved) : null;
    return Array.isArray(parsed) ? parsed : seedEstimates;
  } catch {
    return seedEstimates;
  }
}

// Builds a new estimate from an approved product and its BOM.
// BOM quantities are "per 1,000 units", so we scale them by qty / 1000.
export function createEstimateFromProduct({ product, qty, margin }) {
  const list = readList();
  const base = blankEstimate(list);
  const thousands = Number(qty) / 1000;
  const stamp = Date.now();

  const materials = [];
  const extras = [];

  (product.bom || []).forEach((line, i) => {
    const needed = Number(line.qty) * thousands;
    const wastage = Number(line.wastage || 0);
    const rate = Number(line.rate || 0);

    if (line.uom === "kg") {
      materials.push({
        id: `m${stamp}${i}`,
        name: line.material,
        netKg: round(needed),
        allowanceKg: round((needed * wastage) / 100),
        rate,
      });
    } else {
      // Cartons, cores, labels and so on go under "Other costs"
      extras.push({
        id: `x${stamp}${i}`,
        name: `${line.material} (${round(needed)} ${line.uom})`,
        cost: Math.round(needed * (1 + wastage / 100) * rate),
      });
    }
  });

  const row = {
    ...base,
    customer: product.customer,
    product: product.name,
    qty: Number(qty),
    size: product.size,
    structure: product.structure,
    colours: Number(product.colours),
    margin: Number(margin),
    materials,
    others: [...base.others, ...extras],
    productId: product.id,
  };

  try {
    localStorage.setItem(KEY, JSON.stringify([row, ...list]));
  } catch {
    /* storage blocked: ignore */
  }
  return row;
}