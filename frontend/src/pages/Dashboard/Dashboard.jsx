import React from "react";

import { Box } from "@mui/material";

import {
  ShoppingCart,
  Factory,
  IndianRupee,
  Boxes,
  AlertTriangle,
} from "lucide-react";

import ColorfulStatCard from "../../components/cards/ColorfulStatCard";
import DashboardHero from "../../components/common/DashboardHero";
import ModuleOverview from "../../components/common/ModuleOverview";
import SalesChart from "../../components/charts/SalesChart";
import ProductionChart from "../../components/charts/ProductionChart";
import InventoryChart from "../../components/charts/InventoryChart";
import RecentOrders from "../../components/tables/RecentOrders";
import MachineStatus from "../../components/common/MachineStatus";
import AIInsights from "../../components/ai/AIInsights";

function Dashboard() {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "26px" }}>
      <DashboardHero
        plantName="Urmila Bhupathiraju Industries"
        location="Visakhapatnam Plant"
        metrics={[
          { label: "Open Orders", value: "245" },
          { label: "Active Machines", value: "4 / 5" },
          { label: "Today's Revenue", value: "₹1.8 L" },
        ]}
        progressLabel="Monthly Order Fulfillment"
        progressValue={82}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "20px",
        }}
      >
        <ColorfulStatCard
          title="Total Orders"
          value="245"
          sub="Across all customers"
          trend="+12%"
          icon={<ShoppingCart size={20} />}
          gradient={["#2563eb", "#3b82f6"]}
        />

        <ColorfulStatCard
          title="Production Today"
          value="18 Tons"
          sub="Printing, lamination & slitting"
          trend="+8%"
          icon={<Factory size={20} />}
          gradient={["#7c3aed", "#a855f7"]}
        />

        <ColorfulStatCard
          title="Revenue"
          value="₹18.5 L"
          sub="Month to date"
          trend="+20%"
          icon={<IndianRupee size={20} />}
          gradient={["#16a34a", "#22c55e"]}
        />

        <ColorfulStatCard
          title="Inventory"
          value="85%"
          sub="Warehouse utilization"
          trend="+5%"
          icon={<Boxes size={20} />}
          gradient={["#d97706", "#f59e0b"]}
        />

        <ColorfulStatCard
          title="Low Stock Alerts"
          value="18"
          sub="Below minimum stock level"
          icon={<AlertTriangle size={20} />}
          gradient={["#db2777", "#f43f5e"]}
        />
      </div>

      <ModuleOverview />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: "20px",
        }}
      >
        <SalesChart />

        <InventoryChart />
      </div>

      <ProductionChart />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: "20px",
        }}
      >
        <RecentOrders />

        <MachineStatus />
      </div>

      <AIInsights />
    </Box>
  );
}

export default Dashboard;
