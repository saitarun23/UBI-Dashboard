import { ShieldAlert } from "lucide-react";
import { zoneById, binId, fillInfo } from "../../data/inventoryData";

const pad2 = (n) => String(n).padStart(2, "0");

export default function WarehouseMap({ zoneKey, usage, highlight, onOpenBin }) {
  const zone = zoneById[zoneKey];
  if (!zone) return null;
  const searching = Boolean(highlight);

  return (
    <div className="wm">
      {zone.racks.map((rack) => {
        const levels = Array.from({ length: rack.levels }, (_, i) => rack.levels - i); // top level first
        const bays = Array.from({ length: rack.bays }, (_, i) => i + 1);

        return (
          <section className="rk" key={rack.id}>
            <header className="rk-head">
              <b>Rack {rack.id}</b>
              <span>
                {rack.levels} levels, {rack.bays} bays, {zone.capacity} positions per bin
              </span>
            </header>

            <div className="rk-scroll">
              <div
                className="rk-grid"
                style={{ gridTemplateColumns: `48px repeat(${rack.bays}, minmax(88px, 1fr))` }}
              >
                {levels.map((level) => (
                  <div className="rk-row" key={level}>
                    <div className="rk-level">L{level}</div>
                    {bays.map((bay) => {
                      const id = binId(zone.id, rack.id, level, bay);
                      const u = usage[id];
                      const f = fillInfo(u ? u.used : 0, zone.capacity);
                      const held = u ? u.lots.some((l) => l.status !== "Available") : false;
                      const hit = searching && highlight.has(id);

                      return (
                        <button
                          key={id}
                          type="button"
                          className={`bin fill-${f.key} ${hit ? "hit" : ""} ${
                            searching && !hit ? "dim" : ""
                          }`}
                          onClick={() => onOpenBin(id)}
                          title={`${id}: ${Math.round(f.pct)}% full${u ? `, ${u.lots.length} lot(s)` : ", empty"}`}
                          aria-label={`Bin ${id}, ${Math.round(f.pct)} percent full`}
                        >
                          <span className="bin-code">
                            {rack.id}
                            {level}-{pad2(bay)}
                          </span>
                          <strong>{Math.round(f.pct)}%</strong>
                          <span className="bin-bar">
                            <i style={{ width: `${Math.min(100, f.pct)}%` }} />
                          </span>
                          <small>{u ? `${u.lots.length} lot${u.lots.length > 1 ? "s" : ""}` : "Empty"}</small>
                          {held && <ShieldAlert className="bin-flag" size={14} />}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })}

      <div className="wm-legend">
        <span><i className="lg-sw fill-empty" />Empty</span>
        <span><i className="lg-sw fill-low" />Under 25%</span>
        <span><i className="lg-sw fill-mid" />25 to 60%</span>
        <span><i className="lg-sw fill-high" />60 to 90%</span>
        <span><i className="lg-sw fill-full" />Full</span>
        <span><i className="lg-sw fill-over" />Over capacity</span>
        <span>
          <ShieldAlert size={13} />
          Has stock on hold
        </span>
      </div>
    </div>
  );
}