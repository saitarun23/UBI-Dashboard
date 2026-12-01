import React from "react";

import {
  Layers,
  Thermometer,
  Droplets,
  Activity,
  Package,
  Gauge,
} from "lucide-react";

import DepartmentDetailPage from "../../components/production/DepartmentDetailPage";

const laminationJobs = [
  {
    machine: "Lamination LM-01",
    product: "Coffee Pouch Film",
    status: "Running",
    statusTone: "running",
    details: [
      { icon: <Layers size={16} />, label: "Structure", value: "PET + PE" },
      { icon: <Droplets size={16} />, label: "Adhesive", value: "PU Adhesive" },
      { icon: <Thermometer size={16} />, label: "Temperature", value: "65°C" },
      { icon: <Gauge size={16} />, label: "Speed", value: "180 m/min" },
      { icon: <Package size={16} />, label: "Output", value: "22 Tons" },
    ],
  },
  {
    machine: "Lamination LM-02",
    product: "Snack Wrapper",
    status: "Idle",
    statusTone: "idle",
    details: [
      { icon: <Layers size={16} />, label: "Structure", value: "BOPP + PE" },
      { icon: <Droplets size={16} />, label: "Adhesive", value: "Solvent Free" },
      { icon: <Thermometer size={16} />, label: "Temperature", value: "55°C" },
      { icon: <Gauge size={16} />, label: "Speed", value: "150 m/min" },
      { icon: <Package size={16} />, label: "Output", value: "15 Tons" },
    ],
  },
];

function Lamination() {
  return (
    <DepartmentDetailPage
      accent="amber"
      icon={<Layers size={28} />}
      title="Lamination Department"
      subtitle="Monitor film bonding and adhesive process"
      summary={[
        { icon: <Activity size={22} />, value: "2", label: "Machines" },
        { icon: <Package size={22} />, value: "37 Tons", label: "Today's Output" },
        { icon: <Droplets size={22} />, value: "420 Kg", label: "Adhesive Used" },
      ]}
      sectionTitle="Active Lamination Jobs"
      jobs={laminationJobs}
    />
  );
}

export default Lamination;