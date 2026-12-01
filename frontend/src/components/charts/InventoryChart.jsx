import React from "react";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

import "./Charts.css";

const data = [
  {
    name: "Raw Material",
    value: 40,
  },

  {
    name: "Finished Goods",
    value: 35,
  },

  {
    name: "In Production",
    value: 25,
  },
];

const colors = ["#2563eb", "#16a34a", "#f59e0b"];

function InventoryChart() {
  return (
    <div
      className="chart-card"
      style={{ "--chart-accent": "linear-gradient(90deg, #d97706, #f59e0b)" }}
    >
      <h3>Inventory Status</h3>

      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie data={data} dataKey="value" outerRadius={100} label>
            {data.map((entry, index) => (
              <Cell key={index} fill={colors[index]} />
            ))}
          </Pie>

          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default InventoryChart;
