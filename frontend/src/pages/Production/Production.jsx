import React from "react";

import ProductionHeader from "../../components/production/ProductionHeader";
import FactoryOverview from "../../components/production/FactoryOverview";
import ProductionPipeline from "../../components/production/ProductionPipeline";
import MachineStatus from "../../components/production/MachineStatus";
import ProductionOrders from "../../components/production/ProductionOrders";
import QualityControl from "../../components/production/QualityControl";
import MachineUtilization from "../../components/production/MachineUtilization";
import WastageReports from "../../components/production/WastageReports";
import ProductionAnalytics from "../../components/production/ProductionAnalytics";

import "./Production.css";

function Production() {
  return (
    <div className="production-page">
      <ProductionHeader />

      <FactoryOverview />

      <ProductionPipeline />

      <MachineStatus />

      <ProductionOrders />

      <QualityControl />

      <MachineUtilization />

      <WastageReports />

      <ProductionAnalytics />
    </div>
  );
}

export default Production;