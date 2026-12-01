import React from "react";

import {
  Download,
  Factory,
  Package,
  ShieldCheck,
  Trash2,
  TrendingUp,
} from "lucide-react";

import "./ProductionReports.css";

const reports = [
  {
    title: "Daily Production",
    value: "1,45,000 pcs",
    icon: <Package size={22} />,
    tone: "blue",
  },
  {
    title: "Machine Efficiency",
    value: "92%",
    icon: <Factory size={22} />,
    tone: "violet",
  },
  {
    title: "Quality Approval",
    value: "96%",
    icon: <ShieldCheck size={22} />,
    tone: "emerald",
  },
  {
    title: "Total Waste",
    value: "520 Kg",
    icon: <Trash2 size={22} />,
    tone: "rose",
  },
];

const monthlyData = [
  { month: "January", production: "12,50,000 pcs", quality: "97%", waste: "420 Kg" },
  { month: "February", production: "14,20,000 pcs", quality: "96%", waste: "510 Kg" },
  { month: "March", production: "15,10,000 pcs", quality: "98%", waste: "390 Kg" },
];

function ProductionReports() {
  const exportReport = () => {
    const header = "Month,Production,Quality,Waste\n";

    const rows = monthlyData
      .map((row) => `${row.month},${row.production},${row.quality},${row.waste}`)
      .join("\n");

    const csvContent = header + rows;

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "monthly-production-report.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="pr-page">
      <div className="pr-header">
        <div>
          <h1>Production Reports</h1>
          <p>Production performance and operational analysis</p>
        </div>

        <button className="pr-export-btn" onClick={exportReport}>
          <Download size={17} />
          Export Report
        </button>
      </div>

      <div className="pr-summary">
        {reports.map((report, index) => (
          <div className={`pr-summary-card ${report.tone}`} key={index}>
            <div className="pr-summary-icon">{report.icon}</div>
            <h3>{report.value}</h3>
            <p>{report.title}</p>
          </div>
        ))}
      </div>

      <div className="pr-table-card">
        <h2>Monthly Production Overview</h2>

        <div className="pr-table">
          <div className="pr-table-header">
            <span>Month</span>
            <span>Production</span>
            <span>Quality</span>
            <span>Waste</span>
          </div>

          {monthlyData.map((row, index) => (
            <div className="pr-table-row" key={index}>
              <span className="pr-month">{row.month}</span>
              <span>{row.production}</span>
              <span className="pr-quality">{row.quality}</span>
              <span className="pr-waste">{row.waste}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="pr-growth-box">
        <TrendingUp size={26} />

        <div>
          <h3>Production Growth</h3>
          <p>Output increased by 18% compared to previous month</p>
        </div>
      </div>
    </div>
  );
}

export default ProductionReports;