interface ModelSelectorProps {
  value: string;
  onChange: (mode: string) => void;
  disabled?: boolean;
}

const VLM_OPTIONS = [
  {
    value: "ollama:gemma4:26b",
    label: "Gemma 4",
    size: "26B MoE",
    group: "local",
    detail: "17 GB VRAM",
    badge: "Recomendado",
  },
  {
    value: "ollama:gemma3:12b",
    label: "Gemma 3",
    size: "12B",
    group: "local",
    detail: "10 GB VRAM",
    badge: null,
  },
  {
    value: "ollama:qwen2.5vl:7b",
    label: "Qwen2.5-VL",
    size: "7B",
    group: "local",
    detail: "6 GB VRAM",
    badge: null,
  },
  {
    value: "yolo_only",
    label: "Solo YOLO",
    size: "",
    group: "local",
    detail: "Sin descripciones",
    badge: null,
  },
  {
    value: "claude",
    label: "Claude Sonnet",
    size: "4.6",
    group: "api",
    detail: "~$0.01/img",
    badge: "Premium",
  },
  {
    value: "gemini",
    label: "Gemini Flash",
    size: "2.5",
    group: "api",
    detail: "~$0.001/img",
    badge: null,
  },
  {
    value: "openai",
    label: "GPT-4o",
    size: "",
    group: "api",
    detail: "~$0.008/img",
    badge: null,
  },
];

export default function ModelSelector({
  value,
  onChange,
  disabled = false,
}: ModelSelectorProps) {
  const localModels = VLM_OPTIONS.filter((o) => o.group === "local");
  const apiModels = VLM_OPTIONS.filter((o) => o.group === "api");

  return (
    <div className="space-y-3">
      <label className="block text-xs text-neutral-500 uppercase tracking-widest font-semibold">
        Modelo de análisis
      </label>

      {/* Local models */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {localModels.map((o) => (
          <button
            key={o.value}
            onClick={() => !disabled && onChange(o.value)}
            disabled={disabled}
            className={`
              relative rounded-xl px-3 py-3 text-left transition-all duration-200 border
              ${value === o.value
                ? "border-amber-500/50 bg-amber-500/8 shadow-sm shadow-amber-500/10"
                : "border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--border-hover)]"
              }
              ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}
            `}
          >
            {o.badge && (
              <span className={`absolute -top-2 right-2 text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                o.badge === "Mejor calidad"
                  ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                  : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
              }`}>
                {o.badge}
              </span>
            )}
            <div className="text-sm font-semibold text-neutral-200">{o.label}</div>
            <div className="text-[10px] text-neutral-500 mt-0.5">
              {o.size && <span className="text-neutral-400">{o.size}</span>}
              {o.size && " — "}{o.detail}
            </div>
          </button>
        ))}
      </div>

      {/* API models */}
      <div className="flex gap-2">
        {apiModels.map((o) => (
          <button
            key={o.value}
            onClick={() => !disabled && onChange(o.value)}
            disabled={disabled}
            className={`
              relative flex-1 rounded-xl px-3 py-2.5 text-left transition-all border
              ${value === o.value
                ? "border-blue-500/50 bg-blue-500/8"
                : "border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--border-hover)]"
              }
              ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}
            `}
          >
            {o.badge && (
              <span className="absolute -top-2 right-2 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                {o.badge}
              </span>
            )}
            <div className="text-xs font-semibold text-neutral-300">{o.label} {o.size}</div>
            <div className="text-[10px] text-neutral-600">{o.detail}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
