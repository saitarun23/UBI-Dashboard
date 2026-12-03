import { products as seedProducts } from "../data/productData";

const KEY = "erp.products";

function read() {
  try {
    const saved = localStorage.getItem(KEY);
    const parsed = saved ? JSON.parse(saved) : null;
    return Array.isArray(parsed) ? parsed : seedProducts;
  } catch {
    return seedProducts;
  }
}

// For the "link to product" drop-down
export const getProductList = () =>
  read().map((p) => ({ id: p.id, name: p.name, customer: p.customer }));

// The approved artwork version of a product, or null if unknown
export function approvedArtworkVersion(productId) {
  if (!productId) return null;
  const product = read().find((p) => p.id === productId);
  if (!product) return null;
  const approved = (product.artwork || []).find((a) => a.status === "Approved");
  return approved ? approved.version : null;
}