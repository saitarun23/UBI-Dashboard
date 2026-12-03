import { ArrowLeft, ArrowRight, CalendarDays, Layers, Wrench } from "lucide-react";
import { jobStages, jobDelay, missingSteps, processColor } from "../../data/planningData";
import { fmtShort } from "../../utils/dates";

const stageColor = { Unscheduled: "yellow", Scheduled: "blue", Running: "orange", Completed: "green" };
const forwardLabel = ["Mark scheduled", "Release to floor", "Mark completed"];
const num = (v) => Number(v || 0).toLocaleString("en-IN");

export default function JobBoard({ jobs, onOpen, onMove }) {
  return (
    <div className="kb">
      {jobStages.map((stage, si) => {
        const list = jobs.filter((j) => j.stage === stage);
        return (
          <section className="kb-col" key={stage}>
            <header className={`kb-head grad-${stageColor[stage]}`}>
              <span>{stage}</span>
              <span className="kb-count">{list.length}</span>
            </header>

            <div className="kb-body">
              {list.length === 0 && <p className="kb-empty">No jobs here</p>}

              {list.map((job) => {
                const route = job.route || [];
                const left = missingSteps(job);
                const done = route.length - left.length;
                const delay = jobDelay(job);
                return (
                  <article className={`kb-card pr-${String(job.priority).toLowerCase()}`} key={job.id}>
                    <button type="button" className="kb-open" onClick={() => onOpen(job.id)}>
                      <span className="kb-top">
                        <span className="mono">{job.id}</span>
                        <span className={`prio prio-${String(job.priority).toLowerCase()}`}>{job.priority}</span>
                      </span>
                      <strong>{job.product}</strong>
                      <em>
                        {job.customer} - {num(job.qty)} units
                      </em>
                    </button>

                    <div className="kb-meta">
                      <span>
                        <CalendarDays size={13} />
                        Due {fmtShort(job.due)}
                      </span>
                      {delay > 0 && <span className="badge badge-red">Late {delay}d</span>}
                    </div>

                    <div className="kb-ready">
                      <span className={`ready-tag ${job.material === "Ready" ? "ok" : "bad"}`}>
                        <Layers size={12} />
                        Material {job.material}
                      </span>
                      <span className={`ready-tag ${job.tooling === "Ready" ? "ok" : "bad"}`}>
                        <Wrench size={12} />
                        Cylinders {job.tooling}
                      </span>
                    </div>

                    <div className="kb-route">
                      {route.map((p) => (
                        <i
                          key={p}
                          className={`step-dot grad-${processColor[p] || "blue"} ${
                            left.includes(p) ? "off" : ""
                          }`}
                          title={`${p}: ${left.includes(p) ? "not scheduled" : "scheduled"}`}
                        />
                      ))}
                      <small>
                        {done}/{route.length} steps scheduled
                      </small>
                    </div>

                    <div className="kb-actions">
                      {si > 0 && (
                        <button type="button" className="kb-btn" onClick={() => onMove(job.id, -1)} title="Move back">
                          <ArrowLeft size={14} />
                        </button>
                      )}
                      {si < jobStages.length - 1 && (
                        <button type="button" className="kb-btn go" onClick={() => onMove(job.id, 1)}>
                          {forwardLabel[si]}
                          <ArrowRight size={14} />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}