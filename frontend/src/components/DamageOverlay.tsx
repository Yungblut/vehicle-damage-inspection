import { useRef, useState, useEffect } from "react";
import type { DamageRegion } from "../types";

interface DamageOverlayProps {
  imageSrc: string;
  damages: DamageRegion[];
  imageDimensions: [number, number];
  selectedIndex?: number | null;
  onSelectDamage?: (index: number) => void;
}

function getSeverityColor(severity: number): string {
  if (severity <= 1) return "#22c55e";
  if (severity <= 2) return "#84cc16";
  if (severity <= 3) return "#f59e0b";
  if (severity <= 4) return "#f97316";
  return "#ef4444";
}

const LABELS: Record<string, string> = {
  abolladura: "Abolladura", "rayón": "Rayón", vidrio_roto: "Vidrio roto",
  "óptica_rota": "Óptica", "neumático_desinflado": "Neumático", grieta: "Grieta",
  pintura_descascarada: "Pintura", panel_deformado: "Panel", "parachoques_dañado": "Parachoques",
  espejo_roto: "Espejo", "corrosión": "Corrosión", otro: "Otro",
  crack: "Grieta", dent: "Abolladura", glass_shatter: "Vidrio", lamp_broken: "Óptica",
  scratch: "Rayón", tire_flat: "Neumático",
};

export default function DamageOverlay({ imageSrc, damages, imageDimensions, selectedIndex, onSelectDamage }: DamageOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState({ x: 1, y: 1 });
  const [imgLoaded, setImgLoaded] = useState(false);
  const [origW, origH] = imageDimensions;

  useEffect(() => {
    if (!containerRef.current || !imgLoaded) return;
    const img = containerRef.current.querySelector("img");
    if (!img) return;
    const update = () => setScale({ x: img.clientWidth / origW, y: img.clientHeight / origH });
    update();
    const obs = new ResizeObserver(update);
    obs.observe(img);
    return () => obs.disconnect();
  }, [imgLoaded, origW, origH]);

  const drawable = damages.filter(
    (d) => d.bounding_box.x2 > d.bounding_box.x1 && d.bounding_box.y2 > d.bounding_box.y1
  );

  return (
    <div className="glass rounded-2xl p-3 glow-amber">
      <div ref={containerRef} className="relative inline-block w-full">
        <img
          src={imageSrc}
          alt="Vehículo analizado"
          className="w-full rounded-xl"
          onLoad={() => setImgLoaded(true)}
        />
        {imgLoaded && drawable.map((damage, i) => {
          const { x1, y1, x2, y2, confidence } = damage.bounding_box;
          const color = getSeverityColor(damage.severity);
          const realIdx = damages.indexOf(damage);
          const sel = selectedIndex === realIdx;
          const label = LABELS[damage.damage_type] || damage.damage_type;

          return (
            <div
              key={i}
              onClick={() => onSelectDamage?.(realIdx)}
              className="absolute cursor-pointer"
              style={{
                left: x1 * scale.x, top: y1 * scale.y,
                width: (x2 - x1) * scale.x, height: (y2 - y1) * scale.y,
                border: `${sel ? 3 : 2}px solid ${color}`,
                backgroundColor: `${color}${sel ? "18" : "0a"}`,
                borderRadius: 6,
                transition: "all 0.15s ease",
              }}
            >
              <div
                className="absolute -top-5 left-0 px-1.5 py-0.5 rounded-md text-[9px] font-bold whitespace-nowrap shadow-lg"
                style={{ backgroundColor: color, color: "#0a0a0a" }}
              >
                #{realIdx + 1} {label} {confidence > 0 ? `${Math.round(confidence * 100)}%` : ""}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
