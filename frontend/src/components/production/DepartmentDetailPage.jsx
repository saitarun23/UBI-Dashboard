import React from "react";

import "./DepartmentDetailPage.css";

/**
 * Shared presentational template for department drill-down pages
 * (Printing, Lamination, Slitting, Pouch Making). Each page passes
 * its own icon, accent color, summary stats and job list — this
 * component only handles layout so the four department pages don't
 * have to duplicate ~90% of the same markup and CSS.
 *
 * Props:
 *  - accent: "blue" | "amber" | "rose" | "emerald"
 *  - icon: <Icon /> element for the header chip
 *  - title, subtitle: strings
 *  - summary: [{ icon, value, label }]
 *  - sectionTitle: string
 *  - jobs: [{
 *      machine, product, status, statusTone: "running"|"idle"|"maintenance",
 *      details: [{ icon, label, value }]
 *    }]
 */
function DepartmentDetailPage({
  accent = "blue",
  icon,
  title,
  subtitle,
  summary = [],
  sectionTitle,
  jobs = [],
}) {
  return (
    <div className={`dd-page dd-${accent}`}>
      <div className="dd-header">
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>

        <div className="dd-header-icon">{icon}</div>
      </div>

      <div className="dd-summary">
        {summary.map((item, index) => (
          <div className="dd-summary-card" key={index}>
            <div className="dd-summary-icon">{item.icon}</div>
            <h3>{item.value}</h3>
            <p>{item.label}</p>
          </div>
        ))}
      </div>

      <div className="dd-list-card">
        <h2>{sectionTitle}</h2>

        {jobs.map((job, index) => (
          <div className="dd-job-card" key={index}>
            <div className="dd-job-top">
              <div>
                <span className="dd-machine-chip">{job.machine}</span>
                <h3>{job.product}</h3>
              </div>

              <div className={`dd-status ${job.statusTone}`}>{job.status}</div>
            </div>

            <div
              className="dd-details"
              style={{
                gridTemplateColumns: `repeat(${job.details.length}, 1fr)`,
              }}
            >
              {job.details.map((detail, dIndex) => (
                <div className="dd-detail-item" key={dIndex}>
                  <span className="dd-detail-icon">{detail.icon}</span>
                  <p>{detail.label}</p>
                  <strong>{detail.value}</strong>
                </div>
              ))}
            </div>
          </div>
        ))}

        {jobs.length === 0 && (
          <div className="dd-empty">No active jobs on this line right now.</div>
        )}
      </div>
    </div>
  );
}

export default DepartmentDetailPage;