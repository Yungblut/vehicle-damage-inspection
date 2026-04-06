interface HeaderProps {
  showHealth?: boolean;
  gpuName?: string;
}

export default function Header({ showHealth, gpuName }: HeaderProps) {
  return (
    <header className="relative mb-10">
      {/* Background glow */}
      <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-96 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            {/* Logo icon */}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-amber-500 flex items-center justify-center shadow-lg shadow-red-500/20">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-gradient">
              Crash Reader
            </h1>
          </div>
          <p className="text-neutral-500 text-sm pl-[52px]">
            Inspección de daños vehiculares con IA
          </p>
        </div>

        {/* System status */}
        {showHealth && (
          <div className="hidden sm:flex items-center gap-2 glass rounded-full px-4 py-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
            <span className="text-xs text-neutral-400">
              {gpuName || "GPU Activa"}
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
