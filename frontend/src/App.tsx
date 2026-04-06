import { useState, useMemo, useEffect } from "react";
import Header from "./components/Header";
import ImageUploader from "./components/ImageUploader";
import ModelSelector from "./components/ModelSelector";
import LoadingProgress from "./components/LoadingProgress";
import ErrorAlert from "./components/ErrorAlert";
import DamageOverlay from "./components/DamageOverlay";
import DamageReport from "./components/DamageReport";
import ReportExport from "./components/ReportExport";
import { useDamageAnalysis } from "./hooks/useDamageAnalysis";
import { getHealth } from "./services/api";

export default function App() {
  const { result, isLoading, error, analyze, reset } = useDamageAnalysis();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [vlmMode, setVlmMode] = useState("ollama:gemma4:26b");
  const [selectedDamageIndex, setSelectedDamageIndex] = useState<number | null>(null);
  const [gpuName, setGpuName] = useState<string | null>(null);

  useEffect(() => {
    getHealth().then((h) => setGpuName(h.gpu_name)).catch(() => {});
  }, []);

  const imageSrc = useMemo(() => {
    if (!selectedFile) return null;
    return URL.createObjectURL(selectedFile);
  }, [selectedFile]);

  const handleFileSelected = (file: File) => {
    setSelectedFile(file);
    setSelectedDamageIndex(null);
    analyze(file, vlmMode);
  };

  const handleReset = () => {
    reset();
    setSelectedFile(null);
    setSelectedDamageIndex(null);
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-amber-500/[0.02] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-red-500/[0.02] rounded-full blur-[100px]" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <Header showHealth gpuName={gpuName || undefined} />

        {/* ===== UPLOAD STATE ===== */}
        {!selectedFile && !isLoading && (
          <div className="max-w-2xl mx-auto space-y-8 mt-4">
            {/* Hero text */}
            <div className="text-center space-y-3">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-100">
                Analizá daños vehiculares
                <br />
                <span className="text-gradient">con inteligencia artificial</span>
              </h2>
              <p className="text-neutral-500 text-base max-w-lg mx-auto">
                Subí una foto de un vehículo dañado y obtené un reporte profesional
                detallado con detección automática, clasificación de severidad y
                recomendaciones de reparación.
              </p>
            </div>

            {/* Model selector */}
            <ModelSelector value={vlmMode} onChange={setVlmMode} disabled={isLoading} />

            {/* Upload area */}
            <ImageUploader onFileSelected={handleFileSelected} disabled={isLoading} />

            {/* Features */}
            <div className="grid grid-cols-3 gap-3 pt-4">
              {[
                {
                  icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
                  title: "Detección YOLO",
                  desc: "6 tipos de daño en tiempo real",
                },
                {
                  icon: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z",
                  title: "Descripción VLM",
                  desc: "Análisis detallado con IA generativa",
                },
                {
                  icon: "M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
                  title: "Reporte profesional",
                  desc: "Severidad, zonas y reparaciones",
                },
              ].map((f) => (
                <div key={f.title} className="glass rounded-xl p-4 text-center">
                  <div className="w-10 h-10 rounded-xl bg-neutral-800/80 flex items-center justify-center mx-auto mb-3">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-400">
                      <path d={f.icon} />
                    </svg>
                  </div>
                  <div className="text-sm font-semibold text-neutral-300 mb-1">{f.title}</div>
                  <div className="text-xs text-neutral-600">{f.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== LOADING STATE ===== */}
        {isLoading && <LoadingProgress />}

        {/* ===== ERROR STATE ===== */}
        {error && (
          <div className="max-w-lg mx-auto mt-6">
            <ErrorAlert message={error} onDismiss={handleReset} />
          </div>
        )}

        {/* ===== RESULTS STATE ===== */}
        {result && imageSrc && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            {/* Left: Image */}
            <div className="space-y-3">
              <DamageOverlay
                imageSrc={imageSrc}
                damages={result.damages}
                imageDimensions={result.image_dimensions}
                selectedIndex={selectedDamageIndex}
                onSelectDamage={setSelectedDamageIndex}
              />
              <div className="flex gap-2">
                <ReportExport result={result} />
                <button
                  onClick={handleReset}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-red-500/10 to-amber-500/10 border border-amber-500/20 text-amber-400 text-sm font-semibold hover:border-amber-500/40 flex items-center justify-center gap-2"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="1 4 1 10 7 10" />
                    <path d="M3.51 15a9 9 0 102.13-9.36L1 10" />
                  </svg>
                  Nueva inspección
                </button>
              </div>
            </div>

            {/* Right: Report */}
            <div>
              <DamageReport
                result={result}
                selectedIndex={selectedDamageIndex}
                onSelectDamage={setSelectedDamageIndex}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-16 pt-6 border-t border-neutral-900/50 text-center">
          <p className="text-neutral-800 text-xs">
            Crash Reader — Inspección de daños vehiculares con IA
          </p>
        </footer>
      </div>
    </div>
  );
}
