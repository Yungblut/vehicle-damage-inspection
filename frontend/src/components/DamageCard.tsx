import type { DamageRegion } from "../types";
import SeverityBadge from "./SeverityBadge";

interface DamageCardProps {
  damage: DamageRegion;
  index: number;
  isSelected?: boolean;
  onClick?: () => void;
}

const DAMAGE_ICONS: Record<string, string> = {
  abolladura: "M13 10V3L4 14h7v7l9-11h-7z",
  "rayón": "M4 20h16M4 20l4-4m12 4l-4-4M12 14V4m-4 4l4-4 4 4",
  vidrio_roto: "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5",
  "óptica_rota": "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707",
  grieta: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
  panel_deformado: "M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6z",
  "parachoques_dañado": "M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10",
};

const DAMAGE_LABELS: Record<string, string> = {
  abolladura: "Abolladura", "rayón": "Rayón", vidrio_roto: "Vidrio roto",
  "óptica_rota": "Óptica rota", "neumático_desinflado": "Neumático desinflado",
  grieta: "Grieta", pintura_descascarada: "Pintura descascarada", panel_deformado: "Panel deformado",
  "parachoques_dañado": "Parachoques dañado", espejo_roto: "Espejo roto", "corrosión": "Corrosión",
  otro: "Otro", crack: "Grieta", dent: "Abolladura", glass_shatter: "Vidrio roto",
  lamp_broken: "Óptica rota", scratch: "Rayón", tire_flat: "Neumático",
};

const DETECTED_LABELS: Record<string, { text: string; color: string }> = {
  yolo: { text: "YOLO", color: "text-sky-400 bg-sky-500/10 ring-sky-500/20" },
  vlm: { text: "VLM", color: "text-violet-400 bg-violet-500/10 ring-violet-500/20" },
  ambos: { text: "YOLO+VLM", color: "text-emerald-400 bg-emerald-500/10 ring-emerald-500/20" },
};

export default function DamageCard({ damage, index, isSelected = false, onClick }: DamageCardProps) {
  const label = DAMAGE_LABELS[damage.damage_type] || damage.damage_type;
  const det = DETECTED_LABELS[damage.detected_by] || DETECTED_LABELS.yolo;
  const iconPath = DAMAGE_ICONS[damage.damage_type] || DAMAGE_ICONS.abolladura;

  return (
    <div
      onClick={onClick}
      className={`
        group glass rounded-2xl p-4 cursor-pointer transition-all duration-200
        ${isSelected ? "border-amber-500/40 bg-amber-500/5 glow-amber" : "hover:border-[var(--border-hover)]"}
      `}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`
          w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0
          ${isSelected ? "bg-amber-500/15" : "bg-neutral-800/80"}
        `}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
            className={isSelected ? "text-amber-400" : "text-neutral-500"}>
            <path d={iconPath} />
          </svg>
        </div>

        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-neutral-600 font-mono">#{index + 1}</span>
              <span className="text-sm font-semibold text-neutral-200">{label}</span>
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ring-1 ${det.color}`}>
                {det.text}
              </span>
            </div>
            <SeverityBadge severity={damage.severity} label={damage.severity_label} />
          </div>

          {/* Description */}
          <p className="text-sm text-neutral-400 leading-relaxed mb-3">
            {damage.description}
          </p>

          {/* Metadata */}
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-neutral-500">
            <span className="flex items-center gap-1">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>
              {damage.vehicle_zone.replace(/_/g, " ")}
            </span>
            {damage.approximate_size && (
              <span>{damage.approximate_size}</span>
            )}
            {damage.affects_structure && (
              <span className="text-red-400 font-semibold flex items-center gap-1">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                Estructural
              </span>
            )}
            <span>{damage.repair_recommendation.replace(/_/g, " ")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
