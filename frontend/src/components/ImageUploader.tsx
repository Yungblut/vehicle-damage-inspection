import { useCallback, useRef, useState } from "react";

interface ImageUploaderProps {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
}

export default function ImageUploader({
  onFileSelected,
  disabled = false,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      const validTypes = ["image/png", "image/jpeg", "image/jpg"];
      if (!validTypes.includes(file.type)) {
        alert("Solo se aceptan imagenes PNG o JPG");
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        alert("La imagen no puede superar 15 MB");
        return;
      }
      onFileSelected(file);
    },
    [onFileSelected]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [disabled, handleFile]
  );

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      className={`
        relative group rounded-2xl p-12 text-center cursor-pointer overflow-hidden
        border-2 border-dashed transition-all duration-300
        ${isDragging
          ? "border-amber-500/60 bg-amber-500/5 scale-[1.01]"
          : "border-neutral-800 hover:border-neutral-600 bg-[var(--bg-card)]"
        }
        ${disabled ? "opacity-40 cursor-not-allowed" : ""}
      `}
    >
      {/* Background gradient on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-red-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="relative">
        {/* Upload icon */}
        <div className={`
          mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-5 transition-all duration-300
          ${isDragging ? "bg-amber-500/15 scale-110" : "bg-neutral-800/60 group-hover:bg-neutral-700/60"}
        `}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={`transition-colors ${isDragging ? "text-amber-400" : "text-neutral-500 group-hover:text-neutral-300"}`}>
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </div>

        <p className="text-neutral-300 font-medium mb-1">
          {isDragging ? "Soltar imagen aqui" : "Arrastra una imagen o hace click"}
        </p>
        <p className="text-neutral-600 text-sm">
          JPG o PNG — hasta 15 MB
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
        className="hidden"
        disabled={disabled}
      />
    </div>
  );
}
