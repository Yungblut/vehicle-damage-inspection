interface SeverityBadgeProps {
  severity: number;
  label?: string;
  size?: "sm" | "md";
}

const CONFIG: Record<number, { label: string; bg: string; text: string; ring: string }> = {
  1: { label: "Leve", bg: "bg-emerald-500/12", text: "text-emerald-400", ring: "ring-emerald-500/25" },
  2: { label: "Menor", bg: "bg-lime-500/12", text: "text-lime-400", ring: "ring-lime-500/25" },
  3: { label: "Moderado", bg: "bg-amber-500/12", text: "text-amber-400", ring: "ring-amber-500/25" },
  4: { label: "Grave", bg: "bg-orange-500/12", text: "text-orange-400", ring: "ring-orange-500/25" },
  5: { label: "Critico", bg: "bg-red-500/12", text: "text-red-400", ring: "ring-red-500/25" },
};

export default function SeverityBadge({ severity, label, size = "sm" }: SeverityBadgeProps) {
  const c = CONFIG[severity] || CONFIG[3];
  const displayLabel = label || `${severity}/5 ${c.label}`;

  return (
    <span className={`
      inline-flex items-center gap-1 rounded-full font-semibold ring-1
      ${c.bg} ${c.text} ${c.ring}
      ${size === "sm" ? "text-[10px] px-2 py-0.5" : "text-xs px-2.5 py-1"}
    `}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.text.replace("text-", "bg-")}`} />
      {displayLabel}
    </span>
  );
}
