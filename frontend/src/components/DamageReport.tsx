import type { DamageAnalysisResponse } from "../types";
import DamageCard from "./DamageCard";

interface DamageReportProps {
  result: DamageAnalysisResponse;
  selectedIndex: number | null;
  onSelectDamage: (index: number) => void;
}

const URGENCY: Record<string, { label: string; color: string; bg: string }> = {
  bajo: { label: "Bajo", color: "text-emerald-400", bg: "bg-emerald-500/10" },
  medio: { label: "Medio", color: "text-amber-400", bg: "bg-amber-500/10" },
  alto: { label: "Alto", color: "text-orange-400", bg: "bg-orange-500/10" },
  "crítico": { label: "Critico", color: "text-red-400", bg: "bg-red-500/10" },
};

export default function DamageReport({ result, selectedIndex, onSelectDamage }: DamageReportProps) {
  const urg = URGENCY[result.urgency_level] || URGENCY.medio;
  const v = result.vehicle;

  return (
    <div className="space-y-4">
      {/* Vehicle + Urgency header */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xs text-neutral-500 uppercase tracking-widest font-semibold mb-2">Vehículo</h3>
            <div className="flex flex-wrap gap-2">
              {v.vehicle_type !== "no_determinable" && (
                <span className="text-xs px-2.5 py-1 rounded-lg bg-neutral-800/80 text-neutral-300 font-medium capitalize">
                  {v.vehicle_type}
                </span>
              )}
              {v.main_color !== "no_determinable" && (
                <span className="text-xs px-2.5 py-1 rounded-lg bg-neutral-800/80 text-neutral-300 font-medium capitalize">
                  {v.main_color}
                </span>
              )}
              {v.view_angle !== "no_determinable" && (
                <span className="text-xs px-2.5 py-1 rounded-lg bg-neutral-800/80 text-neutral-300 font-medium">
                  Vista: {v.view_angle.replace(/_/g, " ")}
                </span>
              )}
            </div>
          </div>
          <div className={`px-3 py-1.5 rounded-xl ${urg.bg} ${urg.color} text-xs font-bold ring-1 ring-current/20`}>
            Urgencia: {urg.label}
          </div>
        </div>

        {/* Summary */}
        <p className="text-sm text-neutral-400 leading-relaxed">{result.summary}</p>
        {result.recommendation && (
          <p className="text-sm text-amber-400/70 leading-relaxed mt-2 pl-3 border-l-2 border-amber-500/30">
            {result.recommendation}
          </p>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { value: result.total_damages, label: "Daños", color: "text-amber-400" },
          { value: `${result.detection_time_ms.toFixed(0)}ms`, label: "YOLO", color: "text-sky-400" },
          { value: `${(result.description_time_ms / 1000).toFixed(1)}s`, label: "VLM", color: "text-violet-400" },
          { value: result.vlm_mode.split(":").pop(), label: "Modelo", color: "text-neutral-300" },
        ].map((s) => (
          <div key={s.label} className="glass rounded-xl p-3 text-center">
            <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
            <div className="text-[10px] text-neutral-600 uppercase tracking-wider">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Damage cards */}
      {result.damages.length > 0 ? (
        <div className="space-y-2">
          <h3 className="text-xs text-neutral-500 uppercase tracking-widest font-semibold">
            Daños detectados ({result.damages.length})
          </h3>
          {result.damages.map((damage, i) => (
            <DamageCard
              key={i}
              damage={damage}
              index={i}
              isSelected={selectedIndex === i}
              onClick={() => onSelectDamage(i)}
            />
          ))}
        </div>
      ) : (
        <div className="glass rounded-2xl p-8 text-center border-emerald-500/20">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-3">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-emerald-400">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <p className="text-emerald-400 font-semibold">Sin daños detectados</p>
          <p className="text-neutral-600 text-sm mt-1">El vehículo no presenta daños visibles</p>
        </div>
      )}

      {/* Additional VLM damages */}
      {result.additional_damages.length > 0 && (
        <div className="glass rounded-2xl p-4 border-violet-500/15">
          <h4 className="text-xs text-violet-400 uppercase tracking-widest font-semibold mb-3 flex items-center gap-2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-violet-400">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            Observaciones adicionales del VLM
          </h4>
          <ul className="space-y-2">
            {result.additional_damages.map((d, i) => (
              <li key={i} className="text-sm text-neutral-400 leading-relaxed pl-4 border-l border-violet-500/20">
                {d}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
