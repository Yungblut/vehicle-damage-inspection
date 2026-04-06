import { useState, useEffect } from "react";

const STAGES = [
  { label: "Detectando daños con YOLO", icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" },
  { label: "Anotando imagen para VLM", icon: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" },
  { label: "Generando descripción con IA", icon: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" },
];

export default function LoadingProgress() {
  const [currentStage, setCurrentStage] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Simulate stage progression
    const t1 = setTimeout(() => setCurrentStage(1), 800);
    const t2 = setTimeout(() => setCurrentStage(2), 2000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <div className="max-w-md mx-auto py-16">
      <div className="glass rounded-2xl p-8 glow-amber">
        {/* Spinner */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-2 border-neutral-800" />
            <div className="absolute inset-0 w-16 h-16 rounded-full border-2 border-transparent border-t-amber-500 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center text-xs text-neutral-400 font-mono">
              {elapsed}s
            </div>
          </div>
        </div>

        {/* Stages */}
        <div className="space-y-3">
          {STAGES.map((stage, i) => (
            <div
              key={i}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-500 ${
                i === currentStage
                  ? "bg-amber-500/10 border border-amber-500/20"
                  : i < currentStage
                    ? "opacity-50"
                    : "opacity-30"
              }`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
                className={i === currentStage ? "text-amber-400" : "text-neutral-600"}>
                <path d={stage.icon} />
              </svg>
              <span className={`text-sm ${i === currentStage ? "text-amber-300 font-medium" : "text-neutral-500"}`}>
                {stage.label}
              </span>
              {i === currentStage && (
                <div className="ml-auto flex gap-1">
                  {[0, 1, 2].map((j) => (
                    <div key={j} className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: `${j * 0.15}s` }} />
                  ))}
                </div>
              )}
              {i < currentStage && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="ml-auto text-emerald-500">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </div>
          ))}
        </div>

        <p className="text-center text-neutral-600 text-xs mt-6">
          Esto puede tardar entre 5 y 30 segundos según el modelo
        </p>
      </div>
    </div>
  );
}
