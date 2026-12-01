import React from "react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import "./Charts.css";

const data = [
  {
    month: "Jan",
    sales: 400000,
  },

  {
    month: "Feb",
    sales: 650000,
  },

  {
    month: "Mar",
    sales: 550000,
  },

  {
    month: "Apr",
    sales: 900000,
  },

  {
    month: "May",
    sales: 750000,
  },

  {
    month: "Jun",
    sales: 1200000,
  },
];

function SalesChart() {
  return (
    <div
      className="chart-card"
      style={{ "--chart-accent": "linear-gradient(90deg, #2563eb, #3b82f6)" }}
    >
      <h3>Monthly Sales</h3>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="month" />

          <YAxis />

          <Tooltip />

          <Line
            type="monotone"
            dataKey="sales"
            stroke="#2563eb"
            strokeWidth={3}
            dot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default SalesChart;
