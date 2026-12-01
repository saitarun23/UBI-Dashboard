import React, { useState } from "react";

import { AlertTriangle, ShoppingCart, Truck, CheckCircle2 } from "lucide-react";

import "./ReorderManagement.css";

const initialReorderItems = [
  {
    id: 1,
    material: "Rotogravure Ink — Cyan",
    stock: "95 Kg",
    minimum: "300 Kg",
    order: "400 Kg",
    supplier: "ColorPrint Chemicals",
    leadTime: "4 Days",
    urgency: "Critical",
    ordered: false,
  },
  {
    id: 2,
    material: "Zipper Tape (Resealable)",
    stock: "3,000 Mtr",
    minimum: "5,000 Mtr",
    order: "8,000 Mtr",
    supplier: "PackTech Components",
    leadTime: "6 Days",
    urgency: "Critical",
    ordered: false,
  },
  {
    id: 3,
    material: "PET Film 12 Micron",
    stock: "8 Tons",
    minimum: "10 Tons",
    order: "15 Tons",
    supplier: "Sri Lakshmi Polymers",
    leadTime: "5 Days",
    urgency: "Warning",
    ordered: false,
  },
  {
    id: 4,
    material: "Machine Cleaning Solvent",
    stock: "85 Ltr",
    minimum: "100 Ltr",
    order: "150 Ltr",
    supplier: "Industrial Solvents India",
    leadTime: "3 Days",
    urgency: "Warning",
    ordered: false,
  },
];

function ReorderManagement() {
  const [reorderItems, setReorderItems] = useState(initialReorderItems);

  const pendingCount = reorderItems.filter((item) => !item.ordered).length;

  const placeOrder = (id) => {
    setReorderItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ordered: true } : item)),
    );
  };

  return (
    <div className="reorder-container">
      <div className="reorder-header">
        <div>
          <h2>Purchase Reorder Center</h2>
          <p>Materials below minimum stock, ready to order</p>
        </div>

        <div className="alert-box">
          <AlertTriangle size={20} />
          {pendingCount} Items Need Attention
        </div>
      </div>

      <div className="reorder-list">
        {reorderItems.map((item) => (
          <div className={`reorder-card ${item.urgency.toLowerCase()}`} key={item.id}>
            <div className="reorder-title">
              <div className={`material-alert-icon ${item.urgency.toLowerCase()}`}>
                <Truck size={23} />
              </div>

              <div>
                <h3>{item.material}</h3>
                <span>Supplier: {item.supplier} · Lead time: {item.leadTime}</span>
              </div>

              <span className={`urgency-pill ${item.urgency.toLowerCase()}`}>
                {item.urgency}
              </span>
            </div>

            <div className="stock-details">
              <div>
                <label>Current Stock</label>
                <strong>{item.stock}</strong>
              </div>

              <div>
                <label>Minimum Level</label>
                <strong>{item.minimum}</strong>
              </div>

              <div>
                <label>Recommended Order</label>
                <strong className="recommend">{item.order}</strong>
              </div>
            </div>

            {item.ordered ? (
              <button className="reorder-done-btn" disabled>
                <CheckCircle2 size={18} />
                Purchase Order Created
              </button>
            ) : (
              <button
                className="reorder-create-btn"
                onClick={() => placeOrder(item.id)}
              >
                <ShoppingCart size={18} />
                Create Purchase Order
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ReorderManagement;