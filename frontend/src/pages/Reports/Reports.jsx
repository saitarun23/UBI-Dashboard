import React, { useMemo, useState } from "react";

import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Factory,
  Package,
  ShoppingCart,
  Truck,
  ShieldCheck,
  Boxes,
  Wrench,
  FileText,
  Download,
  CalendarDays,
  Filter,
  ChevronDown,
  ArrowUpRight,
  Clock,
  CheckCircle,
  AlertTriangle,
  IndianRupee,
  Activity,
} from "lucide-react";

import "./Reports.css";

const reportData = {
  "This Month": {
    revenue: 4825000,
    production: 246800,
    dispatches: 580,
    quality: 93.9,
    inventory: 72,
    machine: 84,
  },

  "Last Month": {
    revenue: 4210000,
    production: 218500,
    dispatches: 504,
    quality: 90.4,
    inventory: 68,
    machine: 77,
  },

  "This Quarter": {
    revenue: 13860000,
    production: 714200,
    dispatches: 1648,
    quality: 92.7,
    inventory: 74,
    machine: 82,
  },
};

const monthlyProduction = [
  {
    month: "Mar",
    production: 172000,
    target: 190000,
  },
  {
    month: "Apr",
    production: 188000,
    target: 200000,
  },
  {
    month: "May",
    production: 204000,
    target: 210000,
  },
  {
    month: "Jun",
    production: 219000,
    target: 220000,
  },
  {
    month: "Jul",
    production: 232000,
    target: 225000,
  },
  {
    month: "Aug",
    production: 246800,
    target: 240000,
  },
];

const reportActivities = [
  {
    name: "Monthly Production Report",
    category: "Production",
    generated: "Today, 09:42 AM",
    status: "Ready",
  },
  {
    name: "Sales Performance Report",
    category: "Sales",
    generated: "Today, 09:15 AM",
    status: "Ready",
  },
  {
    name: "Inventory Valuation Report",
    category: "Inventory",
    generated: "Yesterday, 06:20 PM",
    status: "Ready",
  },
  {
    name: "Dispatch Performance Report",
    category: "Dispatch",
    generated: "Yesterday, 04:45 PM",
    status: "Ready",
  },
  {
    name: "Quality Inspection Summary",
    category: "Quality",
    generated: "05 Aug 2026, 05:10 PM",
    status: "Ready",
  },
];

const reportCards = [
  {
    title: "Production Report",
    description: "Output, targets and machine performance",
    icon: <Factory />,
    type: "blue",
  },
  {
    title: "Sales Report",
    description: "Orders, revenue and customer performance",
    icon: <ShoppingCart />,
    type: "green",
  },
  {
    title: "Inventory Report",
    description: "Stock levels and material valuation",
    icon: <Boxes />,
    type: "purple",
  },
  {
    title: "Dispatch Report",
    description: "Shipment and delivery performance",
    icon: <Truck />,
    type: "orange",
  },
  {
    title: "Quality Report",
    description: "Inspection, defects and rejection rate",
    icon: <ShieldCheck />,
    type: "red",
  },
  {
    title: "Maintenance Report",
    description: "Machine downtime and maintenance cost",
    icon: <Wrench />,
    type: "cyan",
  },
];

function Reports() {
  const [period, setPeriod] = useState("This Month");
  const [category, setCategory] = useState("All");

  const data = reportData[period];

  const maxProduction = Math.max(
    ...monthlyProduction.map((item) => item.production),
  );

  const filteredActivities = useMemo(() => {
    if (category === "All") {
      return reportActivities;
    }

    return reportActivities.filter((item) => item.category === category);
  }, [category]);

  const formatCurrency = (value) => {
    return `₹${value.toLocaleString("en-IN")}`;
  };

  return (
    <div className="reports-page">
      {/* HEADER */}

      <div className="reports-header">
        <div>
          <div className="reports-label">
            <BarChart3 size={15} />
            BUSINESS INTELLIGENCE
          </div>

          <h1>Reports & Analytics</h1>

          <p>
            Monitor production, sales, inventory, quality and dispatch
            performance from one place.
          </p>
        </div>

        <div className="reports-header-actions">
          <div className="reports-period">
            <CalendarDays size={16} />

            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option>This Month</option>

              <option>Last Month</option>

              <option>This Quarter</option>
            </select>

            <ChevronDown size={14} />
          </div>

          <button className="reports-export-btn">
            <Download size={16} />
            Export Report
          </button>
        </div>
      </div>

      {/* KPI CARDS */}

      <div className="reports-kpi-grid">
        <div className="reports-kpi revenue">
          <div className="reports-kpi-top">
            <div className="reports-kpi-icon">
              <IndianRupee />
            </div>

            <span className="kpi-growth positive">
              <TrendingUp size={13} />
              14.8%
            </span>
          </div>

          <span className="reports-kpi-label">Total Sales</span>

          <strong>{formatCurrency(data.revenue)}</strong>

          <small>Compared with previous period</small>
        </div>

        <div className="reports-kpi production">
          <div className="reports-kpi-top">
            <div className="reports-kpi-icon">
              <Factory />
            </div>

            <span className="kpi-growth positive">
              <TrendingUp size={13} />
              12.4%
            </span>
          </div>

          <span className="reports-kpi-label">Production Output</span>

          <strong>{data.production.toLocaleString("en-IN")} kg</strong>

          <small>Monthly production volume</small>
        </div>

        <div className="reports-kpi dispatch">
          <div className="reports-kpi-top">
            <div className="reports-kpi-icon">
              <Truck />
            </div>

            <span className="kpi-growth positive">
              <TrendingUp size={13} />
              18.2%
            </span>
          </div>

          <span className="reports-kpi-label">Total Dispatches</span>

          <strong>{data.dispatches}</strong>

          <small>Customer shipments processed</small>
        </div>

        <div className="reports-kpi quality">
          <div className="reports-kpi-top">
            <div className="reports-kpi-icon">
              <ShieldCheck />
            </div>

            <span className="kpi-growth positive">
              <TrendingUp size={13} />
              3.5%
            </span>
          </div>

          <span className="reports-kpi-label">Quality Success</span>

          <strong>{data.quality}%</strong>

          <small>First-pass quality rate</small>
        </div>
      </div>

      {/* MAIN ANALYTICS */}

      <div className="reports-main-grid">
        {/* PRODUCTION CHART */}

        <div className="production-chart-card">
          <div className="reports-card-header">
            <div>
              <h2>Production Performance</h2>

              <p>Actual output compared with monthly target</p>
            </div>

            <div className="chart-legend">
              <span>
                <i className="actual-dot"></i>
                Actual
              </span>

              <span>
                <i className="target-dot"></i>
                Target
              </span>
            </div>
          </div>

          <div className="production-chart">
            <div className="chart-y-axis">
              <span>250K</span>
              <span>200K</span>
              <span>150K</span>
              <span>100K</span>
              <span>50K</span>
              <span>0</span>
            </div>

            <div className="chart-area">
              <div className="chart-grid-lines">
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
              </div>

              <div className="production-bars">
                {monthlyProduction.map((item) => {
                  const height = (item.production / maxProduction) * 100;

                  const targetHeight = (item.target / maxProduction) * 100;

                  return (
                    <div className="production-column" key={item.month}>
                      <div className="bar-wrapper">
                        <div
                          className="target-bar"
                          style={{
                            height: `${targetHeight}%`,
                          }}
                          title={`Target: ${item.target.toLocaleString(
                            "en-IN",
                          )} kg`}
                        />

                        <div
                          className="actual-bar"
                          style={{
                            height: `${height}%`,
                          }}
                          title={`Actual: ${item.production.toLocaleString(
                            "en-IN",
                          )} kg`}
                        >
                          <span className="bar-tooltip">
                            {item.production.toLocaleString("en-IN")} kg
                          </span>
                        </div>
                      </div>

                      <span className="month-label">{item.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* BUSINESS HEALTH */}

        <div className="business-health-card">
          <div className="reports-card-header">
            <div>
              <h2>Business Health</h2>

              <p>Current operational indicators</p>
            </div>

            <Activity size={19} className="health-header-icon" />
          </div>

          <div className="health-metric">
            <div className="health-metric-top">
              <span>Machine Utilization</span>

              <strong>{data.machine}%</strong>
            </div>

            <div className="health-progress">
              <div
                className="health-fill blue-fill"
                style={{
                  width: `${data.machine}%`,
                }}
              />
            </div>

            <small>15 of 18 machines operating</small>
          </div>

          <div className="health-metric">
            <div className="health-metric-top">
              <span>Inventory Utilization</span>

              <strong>{data.inventory}%</strong>
            </div>

            <div className="health-progress">
              <div
                className="health-fill purple-fill"
                style={{
                  width: `${data.inventory}%`,
                }}
              />
            </div>

            <small>Healthy stock availability</small>
          </div>

          <div className="health-metric">
            <div className="health-metric-top">
              <span>On-Time Delivery</span>

              <strong>91.2%</strong>
            </div>

            <div className="health-progress">
              <div
                className="health-fill green-fill"
                style={{
                  width: "91.2%",
                }}
              />
            </div>

            <small>529 of 580 shipments on time</small>
          </div>

          <div className="health-metric">
            <div className="health-metric-top">
              <span>Quality Acceptance</span>

              <strong>{data.quality}%</strong>
            </div>

            <div className="health-progress">
              <div
                className="health-fill orange-fill"
                style={{
                  width: `${data.quality}%`,
                }}
              />
            </div>

            <small>Production quality performance</small>
          </div>
        </div>
      </div>

      {/* REPORT SHORTCUTS */}

      <div className="report-section">
        <div className="section-heading">
          <div>
            <h2>Reports</h2>
            <p>Generate detailed operational reports</p>
          </div>

          <div className="report-category-filter">
            <Filter size={14} />

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option>All</option>

              <option>Production</option>

              <option>Sales</option>

              <option>Inventory</option>

              <option>Dispatch</option>

              <option>Quality</option>
            </select>
          </div>
        </div>

        <div className="report-shortcuts">
          {reportCards.map((report) => (
            <div
              className={`report-shortcut ${report.type}`}
              key={report.title}
            >
              <div className="shortcut-icon">{report.icon}</div>

              <div className="shortcut-content">
                <h3>{report.title}</h3>

                <p>{report.description}</p>
              </div>

              <button
                className="shortcut-action"
                onClick={() => alert(`${report.title} generated successfully.`)}
              >
                <ArrowUpRight size={17} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* LOWER SECTION */}

      <div className="reports-lower-grid">
        {/* RECENT REPORTS */}

        <div className="recent-reports-card">
          <div className="reports-card-header">
            <div>
              <h2>Recent Reports</h2>

              <p>Recently generated reports</p>
            </div>

            <FileText size={19} className="recent-icon" />
          </div>

          <div className="recent-report-list">
            {filteredActivities.map((report, index) => (
              <div className="recent-report" key={index}>
                <div className="recent-file-icon">
                  <FileText size={17} />
                </div>

                <div className="recent-report-info">
                  <strong>{report.name}</strong>

                  <span>
                    {report.category} · {report.generated}
                  </span>
                </div>

                <span className="ready-status">
                  <CheckCircle size={13} />
                  {report.status}
                </span>

                <button className="recent-download" title="Download">
                  <Download size={15} />
                </button>
              </div>
            ))}

            {filteredActivities.length === 0 && (
              <div className="no-reports">
                <FileText size={28} />

                <span>No reports available for this category.</span>
              </div>
            )}
          </div>
        </div>

        {/* ALERTS */}

        <div className="report-alerts-card">
          <div className="reports-card-header">
            <div>
              <h2>Management Alerts</h2>

              <p>Items requiring attention</p>
            </div>

            <AlertTriangle size={19} className="alert-header-icon" />
          </div>

          <div className="management-alert critical">
            <div className="alert-symbol">
              <AlertTriangle size={16} />
            </div>

            <div>
              <strong>3 overdue maintenance tasks</strong>

              <span>Machines require immediate service</span>
            </div>
          </div>

          <div className="management-alert warning">
            <div className="alert-symbol">
              <Boxes size={16} />
            </div>

            <div>
              <strong>8 materials below reorder level</strong>

              <span>Purchase planning is recommended</span>
            </div>
          </div>

          <div className="management-alert success">
            <div className="alert-symbol">
              <TrendingUp size={16} />
            </div>

            <div>
              <strong>Production target exceeded</strong>

              <span>August output is 2.8% above target</span>
            </div>
          </div>

          <div className="management-alert info">
            <div className="alert-symbol">
              <Truck size={16} />
            </div>

            <div>
              <strong>32 deliveries pending</strong>

              <span>Dispatch team should review today's queue</span>
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER SUMMARY */}

      <div className="reports-footer-summary">
        <div>
          <Clock size={17} />

          <span>Last data refresh: Today at 10:42 AM</span>
        </div>

        <span>Data shown is sample ERP operational data</span>
      </div>
    </div>
  );
}

export default Reports;
