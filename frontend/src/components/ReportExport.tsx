import type { DamageAnalysisResponse } from "../types";

interface ReportExportProps {
  result: DamageAnalysisResponse;
}

export default function ReportExport({ result }: ReportExportProps) {
  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `crash-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleExportJSON}
      className="w-full py-2.5 px-4 rounded-xl glass text-neutral-400 text-sm font-medium hover:text-neutral-200 hover:border-[var(--border-hover)] flex items-center justify-center gap-2 group"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:text-amber-400">
        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
      Descargar reporte JSON
    </button>
  );
}
