import React from "react";
import {
  ClipboardList,
  FileText,
  ShoppingCart,
  Clock3,
  IndianRupee,
  TrendingUp,
  Award,
  ArrowUpRight,
  ArrowRight,
  User,
} from "lucide-react";

import SalesJourney from "./SalesJourney";
import "./SalesDashboard.css";

const salesStats = [
  {
    title: "Total Enquiries",
    value: "48",
    change: "+12.5%",
    description: "Compared with last month",
    icon: <ClipboardList />,
    type: "blue",
  },
  {
    title: "Active Quotations",
    value: "26",
    change: "+8.3%",
    description: "7 awaiting customer response",
    icon: <FileText />,
    type: "purple",
  },
  {
    title: "Sales Orders",
    value: "34",
    change: "+15.2%",
    description: "Orders confirmed this month",
    icon: <ShoppingCart />,
    type: "green",
  },
  {
    title: "Pending Orders",
    value: "11",
    change: "3 urgent",
    description: "Require follow-up",
    icon: <Clock3 />,
    type: "orange",
  },
];

const salesOverview = [
  {
    label: "Monthly Sales",
    value: "₹18.42 L",
    change: "+14.8%",
    icon: <IndianRupee />,
    type: "blue",
  },
  {
    label: "Conversion Rate",
    value: "70.8%",
    change: "+5.4%",
    icon: <TrendingUp />,
    type: "green",
  },
];

const enquiries = [
  {
    id: "ENQ-2026-0145",
    customer: "ABC Foods",
    product: "Printed Stand-up Pouch",
    quantity: "50,000 pcs",
    date: "10 Aug 2026",
    status: "New",
  },
  {
    id: "ENQ-2026-0144",
    customer: "ITC Manufacturing",
    product: "Laminated Film",
    quantity: "12,000 kg",
    date: "09 Aug 2026",
    status: "Quotation",
  },
  {
    id: "ENQ-2026-0143",
    customer: "Fresh Foods",
    product: "Center Seal Pouch",
    quantity: "35,000 pcs",
    date: "08 Aug 2026",
    status: "Negotiation",
  },
  {
    id: "ENQ-2026-0142",
    customer: "Global Foods",
    product: "Printed Roll Film",
    quantity: "8,500 kg",
    date: "07 Aug 2026",
    status: "Quotation",
  },
];

const salesOrders = [
  {
    id: "SO-2026-0067",
    customer: "ABC Foods",
    product: "Printed Pouch",
    amount: "₹2.34 L",
    delivery: "20 Aug 2026",
    status: "In Production",
  },
  {
    id: "SO-2026-0066",
    customer: "ITC Manufacturing",
    product: "Laminated Film",
    amount: "₹4.82 L",
    delivery: "18 Aug 2026",
    status: "Confirmed",
  },
  {
    id: "SO-2026-0065",
    customer: "Fresh Foods",
    product: "Center Seal Pouch",
    amount: "₹1.76 L",
    delivery: "16 Aug 2026",
    status: "Quality Check",
  },
  {
    id: "SO-2026-0064",
    customer: "Global Foods",
    product: "Printed Roll Film",
    amount: "₹3.25 L",
    delivery: "22 Aug 2026",
    status: "Pending",
  },
];

// Customers ranked by business value this month — each gets a share
// (relative to the top customer) so the bar length is meaningful.
const topCustomers = [
  {
    name: "ITC Manufacturing",
    initials: "IM",
    value: "₹4.82 L",
    orders: 6,
    share: 100,
    type: "blue",
  },
  {
    name: "ABC Foods",
    initials: "AF",
    value: "₹3.65 L",
    orders: 5,
    share: 76,
    type: "purple",
  },
  {
    name: "Global Foods",
    initials: "GF",
    value: "₹3.25 L",
    orders: 4,
    share: 67,
    type: "green",
  },
  {
    name: "Fresh Foods",
    initials: "FF",
    value: "₹1.76 L",
    orders: 3,
    share: 36,
    type: "orange",
  },
  {
    name: "Sunrise Agro",
    initials: "SA",
    value: "₹1.42 L",
    orders: 2,
    share: 29,
    type: "blue",
  },
];

function SalesDashboard() {
  return (
    <div className="sales-dashboard">
      {/* Header */}

      <div className="sales-header">
        <div>
          <span className="sales-badge">
            <TrendingUp size={16} />
            Sales Management
          </span>

          <h1>Sales Dashboard</h1>

          <p>
            Monitor enquiries, quotations, orders and customer sales
            performance.
          </p>
        </div>

        <div className="sales-date">
          <span>Current Period</span>
          <strong>August 2026</strong>
        </div>
      </div>

      {/* How a customer order moves through the system */}

      <SalesJourney
        title="How a customer order moves through Sales"
        subtitle="Every order passes through these four stages, in order"
        counts={{ enquiry: 48, quotation: 26, order: 18, production: 11 }}
      />

      {/* Statistics */}

      <div className="sales-stats-grid">
        {salesStats.map((stat, index) => (
          <div className={`sales-stat-card ${stat.type}`} key={index}>
            <div className="sales-stat-icon">{stat.icon}</div>

            <div className="sales-stat-content">
              <span>{stat.title}</span>

              <h2>{stat.value}</h2>

              <div className="sales-stat-bottom">
                <strong>
                  <ArrowUpRight size={14} />
                  {stat.change}
                </strong>

                <small>{stat.description}</small>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Sales Overview */}

      <div className="sales-overview-grid">
        {salesOverview.map((item, index) => (
          <div className={`sales-overview-card ${item.type}`} key={index}>
            <div className="overview-icon">{item.icon}</div>

            <div>
              <span>{item.label}</span>

              <h2>{item.value}</h2>

              <p>
                <ArrowUpRight size={14} />
                {item.change} this month
              </p>
            </div>
          </div>
        ))}

        <div className="sales-target-card">
          <div className="target-header">
            <div>
              <span>Monthly Target</span>
              <h3>₹25.00 L</h3>
            </div>

            <strong>73.7%</strong>
          </div>

          <div className="target-progress">
            <div style={{ width: "73.7%" }}></div>
          </div>

          <p>₹18.42 L achieved out of ₹25.00 L target</p>
        </div>
      </div>

      {/* Main Content */}

      <div className="sales-main-grid">
        {/* Pipeline — a connected funnel: icon rail on the left,
            each stage showing its record count, value and how much
            of it carried through from the stage before it */}

        {/* Top Customers — who's driving the most business this month */}

        <div className="sales-card">
          <div className="section-header">
            <div>
              <h2>Top Customers</h2>
              <p>Customers driving the most business this month</p>
            </div>

            <button className="view-button">
              View All
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="top-customers-list">
            {topCustomers.map((customer, index) => (
              <div
                className={`top-customer-item rank-${index + 1}`}
                key={customer.name}
              >
                <span className="top-customer-rank">{index + 1}</span>

                <div className={`top-customer-avatar ${customer.type}`}>
                  {index === 0 ? <Award size={18} /> : customer.initials}
                </div>

                <div className="top-customer-body">
                  <div className="top-customer-top">
                    <strong>{customer.name}</strong>
                    <span className="top-customer-value">{customer.value}</span>
                  </div>

                  <span className="top-customer-meta">
                    {customer.orders} orders this month
                  </span>

                  <div className="top-customer-track">
                    <div
                      className={`top-customer-bar ${customer.type}`}
                      style={{ width: `${customer.share}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Enquiries */}

        <div className="sales-card">
          <div className="section-header">
            <div>
              <h2>Recent Enquiries</h2>
              <p>Latest customer requirements</p>
            </div>

            <button className="icon-action">
              <ArrowRight size={18} />
            </button>
          </div>

          <div className="enquiry-list">
            {enquiries.map((item) => (
              <div className="enquiry-item" key={item.id}>
                <div className="customer-icon">
                  <User size={18} />
                </div>

                <div className="enquiry-info">
                  <div className="enquiry-top">
                    <strong>{item.id}</strong>

                    <span
                      className={`enquiry-status ${item.status
                        .toLowerCase()
                        .replace(" ", "-")}`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <h4>{item.customer}</h4>

                  <p>{item.product}</p>

                  <div className="enquiry-meta">
                    <span>{item.quantity}</span>
                    <span>{item.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sales Orders */}

      <div className="sales-card orders-card">
        <div className="section-header">
          <div>
            <h2>Recent Sales Orders</h2>
            <p>Track confirmed customer orders</p>
          </div>

          <button className="view-button">
            View All Orders
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="orders-table-wrapper">
          <table className="sales-orders-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Order Value</th>
                <th>Delivery Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {salesOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong className="order-id">{order.id}</strong>
                  </td>

                  <td>{order.customer}</td>

                  <td>{order.product}</td>

                  <td>
                    <strong>{order.amount}</strong>
                  </td>

                  <td>{order.delivery}</td>

                  <td>
                    <span
                      className={`order-status ${order.status
                        .toLowerCase()
                        .replaceAll(" ", "-")}`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default SalesDashboard;