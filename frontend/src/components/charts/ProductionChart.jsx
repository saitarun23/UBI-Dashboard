import React from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

import "./Charts.css";

const data = [
  {
    name: "Printing",
    value: 85,
  },

  {
    name: "Lamination",
    value: 70,
  },

  {
    name: "Slitting",
    value: 90,
  },

  {
    name: "Packing",
    value: 65,
  },
];

function ProductionChart() {
  return (
    <div
      className="chart-card"
      style={{ "--chart-accent": "linear-gradient(90deg, #7c3aed, #a855f7)" }}
    >
      <h3>Production Performance</h3>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="name" />

          <YAxis />

          <Tooltip />

          <Bar dataKey="value" fill="#7c3aed" radius={[10, 10, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default ProductionChart;
