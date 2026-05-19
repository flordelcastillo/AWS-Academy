import { useState } from "react";
import MapView from "./components/MapView";
import { institutions, TYPE_META } from "./data/institutions";
import "./App.css";

const highlighted = institutions.find((i) => i.highlighted);
const others = institutions.filter((i) => !i.highlighted);
const sorted = [highlighted, ...others.sort((a, b) => a.name.localeCompare(b.name, "es"))];

const TYPES = ["all", "universidad_publica", "universidad_privada", "instituto", "otro"];
const TYPE_LABELS = {
  all: "Todas",
  universidad_publica: "Univ. Públicas",
  universidad_privada: "Univ. Privadas",
  instituto: "Institutos",
  otro: "Otros",
};

export default function App() {
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const filtered = sorted.filter((inst) => {
    const matchesType = typeFilter === "all" || inst.type === typeFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      inst.name.toLowerCase().includes(q) ||
      (inst.city && inst.city.toLowerCase().includes(q)) ||
      inst.province.toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  const counts = Object.fromEntries(
    Object.keys(TYPE_META).map((t) => [t, institutions.filter((i) => i.type === t).length])
  );

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>Instituciones Educativas</h1>
          <p className="subtitle">Argentina &middot; {institutions.length} ubicaciones</p>

          <div className="legend-section">
            <div className="legend highlighted-legend">
              <span className="legend-dot" style={{ background: "#f59e0b", border: "2px solid #92400e", boxShadow: "0 0 0 3px #f59e0b44" }} />
              <span>Univ. Nacional de Villa Mercedes</span>
            </div>
            {Object.entries(TYPE_META).map(([type, meta]) => (
              <div className="legend" key={type}>
                <span className="legend-dot" style={{ background: meta.color, border: `2px solid ${meta.border}` }} />
                <span style={{ color: meta.text, fontWeight: 600 }}>{meta.label}</span>
                <span className="legend-count">({counts[type]})</span>
              </div>
            ))}
          </div>

          <div className="type-filters">
            {TYPES.map((t) => (
              <button
                key={t}
                className={`filter-btn${typeFilter === t ? " active" : ""}`}
                style={typeFilter === t && t !== "all" ? {
                  background: TYPE_META[t]?.color,
                  borderColor: TYPE_META[t]?.border,
                  color: "#fff",
                } : {}}
                onClick={() => setTypeFilter(t)}
              >
                {TYPE_LABELS[t]}
              </button>
            ))}
          </div>

          <input
            className="search"
            type="text"
            placeholder="Buscar institución o ciudad..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <ul className="institution-list">
          {filtered.map((inst, i) => {
            const meta = TYPE_META[inst.type];
            return (
              <li
                key={i}
                className={`institution-item${inst.highlighted ? " highlighted" : ""}${selected === inst ? " active" : ""}`}
                onClick={() => setSelected(inst)}
              >
                <span
                  className="type-dot"
                  style={{
                    background: inst.highlighted ? "#f59e0b" : meta?.color,
                    border: `2px solid ${inst.highlighted ? "#92400e" : meta?.border}`,
                  }}
                />
                <div className="inst-text">
                  <div className="inst-name">
                    {inst.highlighted && <span className="star">★ </span>}
                    {inst.name}
                  </div>
                  <div className="inst-meta">
                    <span
                      className="type-badge"
                      style={{ background: meta?.bg, color: meta?.text, borderColor: `${meta?.color}55` }}
                    >
                      {meta?.label}
                    </span>
                    <span className="inst-location">
                      {inst.city && `${inst.city}, `}{inst.province}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
          {filtered.length === 0 && (
            <li className="no-results">Sin resultados</li>
          )}
        </ul>
      </aside>

      <main className="map-container">
        <MapView selected={selected} onSelect={setSelected} />
      </main>
    </div>
  );
}
