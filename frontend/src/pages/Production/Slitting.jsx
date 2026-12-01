import React from "react";

import { Scissors, Package, Activity, Ruler, User, Trash2 } from "lucide-react";

import DepartmentDetailPage from "../../components/production/DepartmentDetailPage";

const slittingJobs = [
  {
    machine: "Slitting SL-01",
    product: "Coffee Packaging Film",
    status: "Running",
    statusTone: "running",
    details: [
      { icon: <Ruler size={16} />, label: "Input Roll", value: "1200 mm" },
      { icon: <Ruler size={16} />, label: "Output Width", value: "250 mm" },
      { icon: <Package size={16} />, label: "Produced Rolls", value: "24 Rolls" },
      { icon: <Trash2 size={16} />, label: "Scrap", value: "35 Kg" },
      { icon: <User size={16} />, label: "Operator", value: "Ravi" },
    ],
  },
  {
    machine: "Slitting SL-02",
    product: "Snack Wrapper Film",
    status: "Idle",
    statusTone: "idle",
    details: [
      { icon: <Ruler size={16} />, label: "Input Roll", value: "1000 mm" },
      { icon: <Ruler size={16} />, label: "Output Width", value: "300 mm" },
      { icon: <Package size={16} />, label: "Produced Rolls", value: "18 Rolls" },
      { icon: <Trash2 size={16} />, label: "Scrap", value: "22 Kg" },
      { icon: <User size={16} />, label: "Operator", value: "Kiran" },
    ],
  },
];

function Slitting() {
  return (
    <DepartmentDetailPage
      accent="rose"
      icon={<Scissors size={28} />}
      title="Slitting Department"
      subtitle="Monitor roll cutting and material conversion"
      summary={[
        { icon: <Activity size={22} />, value: "2", label: "Active Machines" },
        { icon: <Package size={22} />, value: "42", label: "Output Rolls" },
        { icon: <Trash2 size={22} />, value: "57 Kg", label: "Scrap Generated" },
      ]}
      sectionTitle="Slitting Jobs"
      jobs={slittingJobs}
    />
  );
}

export default Slitting;