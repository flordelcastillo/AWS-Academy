import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { institutions, TYPE_META } from "../data/institutions";

function makePin(color, border, size = 22, pulse = false) {
  return new L.DivIcon({
    className: "",
    html: `
      <div style="position:relative; width:${size}px; height:${size}px;">
        ${pulse ? `<div style="
          position:absolute; inset:-6px;
          border-radius:50%;
          background:${color}33;
          animation:pulse 1.8s ease-in-out infinite;
        "></div>` : ""}
        <div style="
          width:${size}px; height:${size}px;
          background:${color};
          border:2.5px solid ${border};
          border-radius: 50% 50% 50% 0;
          transform:rotate(-45deg);
          box-shadow:0 2px 6px rgba(0,0,0,0.35);
        "></div>
      </div>
      ${pulse ? `<style>@keyframes pulse{0%,100%{transform:scale(1);opacity:.6}50%{transform:scale(1.5);opacity:0}}</style>` : ""}
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -(size + 4)],
  });
}

const icons = {
  highlighted:         makePin("#f59e0b", "#92400e", 30, true),
  universidad_publica: makePin(TYPE_META.universidad_publica.color, TYPE_META.universidad_publica.border, 22),
  universidad_privada: makePin(TYPE_META.universidad_privada.color, TYPE_META.universidad_privada.border, 22),
  instituto:           makePin(TYPE_META.instituto.color,           TYPE_META.instituto.border,           22),
  otro:                makePin(TYPE_META.otro.color,                TYPE_META.otro.border,                22),
};

function FlyTo({ target }) {
  const map = useMap();
  if (target) map.flyTo([target.lat, target.lng], 13, { duration: 1.2 });
  return null;
}

function TypeBadge({ type }) {
  const m = TYPE_META[type];
  if (!m) return null;
  return (
    <span style={{
      display: "inline-block",
      padding: "1px 7px",
      borderRadius: 3,
      fontSize: 10,
      fontWeight: 700,
      letterSpacing: 0.4,
      textTransform: "uppercase",
      background: m.bg,
      color: m.text,
      border: `1px solid ${m.color}55`,
      marginBottom: 6,
    }}>
      {m.label}
    </span>
  );
}

export default function MapView({ selected, onSelect }) {
  return (
    <MapContainer center={[-35.5, -63]} zoom={5} style={{ width: "100%", height: "100%" }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {selected && <FlyTo target={selected} />}
      {institutions.map((inst, i) => (
        <Marker
          key={i}
          position={[inst.lat, inst.lng]}
          icon={inst.highlighted ? icons.highlighted : icons[inst.type] ?? icons.otro}
          eventHandlers={{ click: () => onSelect(inst) }}
        >
          <Popup>
            <div style={{ minWidth: 210 }}>
              {inst.highlighted && (
                <div style={{
                  background: "#fef3c7", border: "1px solid #f59e0b",
                  borderRadius: 4, padding: "2px 8px", marginBottom: 6,
                  fontSize: 11, color: "#92400e", fontWeight: 700,
                  textTransform: "uppercase", letterSpacing: 0.5,
                }}>
                  ★ Institución destacada
                </div>
              )}
              <TypeBadge type={inst.type} />
              <strong style={{ display: "block", fontSize: 13.5, color: inst.highlighted ? "#92400e" : "#1e293b", lineHeight: 1.4 }}>
                {inst.name}
              </strong>
              <div style={{ marginTop: 4, fontSize: 12, color: "#555" }}>
                {inst.city && `${inst.city}, `}{inst.province}
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>Argentina</div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
