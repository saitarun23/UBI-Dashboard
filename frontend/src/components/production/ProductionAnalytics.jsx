import React from "react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  Cell,
} from "recharts";

import { TrendingUp, Target, Gauge } from "lucide-react";

import "./ProductionAnalytics.css";

const productionData = [
  { day: "Mon", output: 32000 },
  { day: "Tue", output: 38000 },
  { day: "Wed", output: 42000 },
  { day: "Thu", output: 45000 },
  { day: "Fri", output: 50000 },
  { day: "Sat", output: 45200 },
];

const machineData = [
  { machine: "RG-01", efficiency: 92 },
  { machine: "LM-02", efficiency: 78 },
  { machine: "SL-03", efficiency: 95 },
  { machine: "PM-04", efficiency: 85 },
];

const barColor = (value) => {
  if (value >= 90) return "#16a34a";
  if (value >= 80) return "#4f46e5";
  return "#d97706";
};

function ProductionAnalytics() {
  return (
    <section className="pa-card">
      <div className="pa-header">
        <div>
          <h2>Production Analytics</h2>
          <p>Factory performance and production insights</p>
        </div>

        <div className="pa-icon">
          <TrendingUp size={22} />
        </div>
      </div>

      <div className="pa-chart-box">
        <h3>Daily Production Trend</h3>

        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={productionData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
            <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                fontSize: 12,
              }}
            />
            <Line
              type="monotone"
              dataKey="output"
              stroke="#4f46e5"
              strokeWidth={3}
              dot={{ fill: "#4f46e5", r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="pa-grid">
        <div className="pa-achievement-box">
          <Target size={28} />
          <h3>Target Achievement</h3>
          <p>50,000 pcs Target</p>
          <strong>90%</strong>
        </div>

        <div className="pa-machine-chart">
          <h3>
            <Gauge size={16} />
            Machine Efficiency
          </h3>

          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={machineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
              <XAxis dataKey="machine" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #e2e8f0",
                  fontSize: 12,
                }}
              />
              <Bar dataKey="efficiency" radius={[8, 8, 0, 0]}>
                {machineData.map((entry, index) => (
                  <Cell key={index} fill={barColor(entry.efficiency)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

export default ProductionAnalytics;