import React from "react";

import WarehouseHeader from "../../components/inventory/WarehouseHeader";
import InventoryOverview from "../../components/inventory/InventoryOverview";
import StockHealth from "../../components/inventory/StockHealth";
import InventoryAIInsights from "../../components/inventory/InventoryAIInsights";
import MaterialInventory from "../../components/inventory/MaterialInventory";
import FinishedGoodsInventory from "../../components/inventory/FinishedGoodsInventory";
import StockMovement from "../../components/inventory/StockMovement";
import ReorderManagement from "../../components/inventory/ReorderManagement";

import "./Inventory.css";

function Inventory() {
  return (
    <div className="inventory-page">
      <WarehouseHeader />

      <InventoryOverview />

      <StockHealth />

      <InventoryAIInsights />

      <MaterialInventory />

      <FinishedGoodsInventory />

      <StockMovement />

      <ReorderManagement />
    </div>
  );
}

export default Inventory;