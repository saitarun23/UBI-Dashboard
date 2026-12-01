import React from "react";

import {
  Printer,
  Layers,
  Palette,
  Package,
  User,
  Activity,
} from "lucide-react";

import DepartmentDetailPage from "../../components/production/DepartmentDetailPage";

const printingJobs = [
  {
    machine: "Rotogravure RG-01",
    product: "Coffee Packaging Pouch",
    status: "Running",
    statusTone: "running",
    details: [
      { icon: <Layers size={16} />, label: "Film", value: "PET 12 Micron" },
      { icon: <Palette size={16} />, label: "Ink", value: "CMYK + White" },
      { icon: <Printer size={16} />, label: "Cylinder", value: "CG-102" },
      { icon: <User size={16} />, label: "Operator", value: "Ramesh" },
      { icon: <Package size={16} />, label: "Output", value: "18,500 pcs" },
    ],
  },
  {
    machine: "Rotogravure RG-02",
    product: "Snack Wrapper",
    status: "Maintenance",
    statusTone: "maintenance",
    details: [
      { icon: <Layers size={16} />, label: "Film", value: "BOPP Film" },
      { icon: <Palette size={16} />, label: "Ink", value: "Red + Yellow" },
      { icon: <Printer size={16} />, label: "Cylinder", value: "SN-220" },
      { icon: <User size={16} />, label: "Operator", value: "Suresh" },
      { icon: <Package size={16} />, label: "Output", value: "12,000 pcs" },
    ],
  },
];

function Printing() {
  return (
    <DepartmentDetailPage
      accent="blue"
      icon={<Printer size={28} />}
      title="Printing Department"
      subtitle="Rotogravure printing production monitoring"
      summary={[
        { icon: <Activity size={22} />, value: "2", label: "Active Machines" },
        { icon: <Package size={22} />, value: "30,500", label: "Today's Output" },
        { icon: <Layers size={22} />, value: "5", label: "Running Jobs" },
      ]}
      sectionTitle="Printing Jobs"
      jobs={printingJobs}
    />
  );
}

export default Printing;