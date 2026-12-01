import React from "react";

import {
  Recycle,
  TrendingDown,
  IndianRupee,
  Package,
} from "lucide-react";

import "./WastageReports.css";

const wasteData = [
  {
    name: "PET / BOPP Film",
    used: "18 Tons",
    waste: "450 Kg",
    recovery: 85,
  },
  {
    name: "Ink Consumption",
    used: "320 Kg",
    waste: "18 Kg",
    recovery: 94,
  },
  {
    name: "Adhesive",
    used: "210 Kg",
    waste: "12 Kg",
    recovery: 96,
  },
];

function WastageReports() {
  return (
    <section className="wr-card">
      <div className="wr-header">
        <div>
          <h2>Production Waste Analysis</h2>
          <p>Track material loss and recycling performance</p>
        </div>

        <div className="wr-icon">
          <Recycle size={22} />
        </div>
      </div>

      <div className="wr-materials">
        {wasteData.map((item, index) => (
          <div className="wr-material-card" key={index}>
            <div className="wr-material-title">
              <Package size={16} />
              <h3>{item.name}</h3>
            </div>

            <div className="wr-row">
              <span>Used</span>
              <strong>{item.used}</strong>
            </div>

            <div className="wr-row">
              <span>Waste</span>
              <strong className="wr-danger">{item.waste}</strong>
            </div>

            <div className="wr-recovery">
              <div className="wr-recovery-top">
                <span>Recovery</span>
                <strong>{item.recovery}%</strong>
              </div>

              <div className="wr-recovery-bar">
                <div style={{ width: `${item.recovery}%` }}></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="wr-impact">
        <div>
          <IndianRupee size={20} />
          <span>Monthly Waste Cost</span>
          <h3>₹1,25,000</h3>
        </div>

        <div>
          <Recycle size={20} />
          <span>Recycled Material</span>
          <h3>2.8 Tons</h3>
        </div>

        <div>
          <TrendingDown size={20} />
          <span>Waste Reduction</span>
          <h3>18%</h3>
        </div>
      </div>
    </section>
  );
}

export default WastageReports;