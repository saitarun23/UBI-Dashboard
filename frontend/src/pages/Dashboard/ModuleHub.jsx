import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, ArrowUpRight } from "lucide-react";
import { navigation } from "../../data/navigation";
import { moduleColor, hubStatus } from "../../data/moduleColors";
import "./ModuleHub.css";

export default function ModuleHub() {
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return navigation
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (i) =>
            i.path !== "/" &&
            (!q || `${i.label} ${i.description}`.toLowerCase().includes(q))
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [query]);

  return (
    <section className="hub">
      <div className="hub-head">
        <div>
          <h2>Open a module</h2>
          <p>Each coloured tile is one department. Click a tile to open it.</p>
        </div>
        <label className="hub-search">
          <Search size={16} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a module..."
          />
        </label>
      </div>

      {groups.map((g) => (
        <div key={g.section} className="hub-group">
          <h3>{g.section}</h3>
          <div className="hub-grid">
            {g.items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`tile grad-${moduleColor[item.path] || "indigo"}`}
                >
                  <span className="tile-icon">
                    <Icon size={22} />
                  </span>
                  <span className="tile-name">{item.label}</span>
                  <span className="tile-desc">{item.description}</span>
                  <span className="tile-foot">
                    <span className="tile-live">{hubStatus[item.path]}</span>
                    <ArrowUpRight size={16} />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}

      {groups.length === 0 && <p className="hub-empty">No module found. Try another word.</p>}
    </section>
  );
}