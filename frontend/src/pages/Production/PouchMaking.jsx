import React from "react";

import {
  Package,
  Factory,
  Activity,
  User,
  Ruler,
  AlertTriangle,
} from "lucide-react";

import DepartmentDetailPage from "../../components/production/DepartmentDetailPage";

const pouchJobs = [
  {
    machine: "Pouch Machine PM-01",
    product: "Coffee Standup Pouch",
    status: "Running",
    statusTone: "running",
    details: [
      { icon: <Ruler size={16} />, label: "Pouch Size", value: "250g" },
      { icon: <Package size={16} />, label: "Material", value: "PET + PE" },
      { icon: <Activity size={16} />, label: "Production", value: "45,000 pcs" },
      { icon: <AlertTriangle size={16} />, label: "Rejection", value: "350 pcs" },
      { icon: <User size={16} />, label: "Operator", value: "Ramesh" },
    ],
  },
  {
    machine: "Pouch Machine PM-02",
    product: "Rice Packaging Pouch",
    status: "Maintenance",
    statusTone: "maintenance",
    details: [
      { icon: <Ruler size={16} />, label: "Pouch Size", value: "1 Kg" },
      { icon: <Package size={16} />, label: "Material", value: "BOPP + PE" },
      { icon: <Activity size={16} />, label: "Production", value: "70,000 pcs" },
      { icon: <AlertTriangle size={16} />, label: "Rejection", value: "600 pcs" },
      { icon: <User size={16} />, label: "Operator", value: "Suresh" },
    ],
  },
  {
    machine: "Pouch Machine PM-03",
    product: "Snack Wrapper",
    status: "Running",
    statusTone: "running",
    details: [
      { icon: <Ruler size={16} />, label: "Pouch Size", value: "500g" },
      { icon: <Package size={16} />, label: "Material", value: "BOPP Film" },
      { icon: <Activity size={16} />, label: "Production", value: "30,000 pcs" },
      { icon: <AlertTriangle size={16} />, label: "Rejection", value: "120 pcs" },
      { icon: <User size={16} />, label: "Operator", value: "Kiran" },
    ],
  },
];

function PouchMaking() {
  return (
    <DepartmentDetailPage
      accent="emerald"
      icon={<Package size={28} />}
      title="Pouch Making Department"
      subtitle="Monitor pouch production and machine performance"
      summary={[
        { icon: <Factory size={22} />, value: "3", label: "Machines" },
        { icon: <Package size={22} />, value: "1,45,000", label: "Today's Production" },
        { icon: <AlertTriangle size={22} />, value: "1,070", label: "Rejected Pieces" },
      ]}
      sectionTitle="Production Jobs"
      jobs={pouchJobs}
    />
  );
}

export default PouchMaking;