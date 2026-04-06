import { useState } from "react";

const sections = [
  {
    id: "repo",
    title: "Tu Repo Actual",
    icon: "🔍",
  },
  {
    id: "concepto",
    title: "Concepto Crash-Reader",
    icon: "💡",
  },
  {
    id: "arquitectura",
    title: "Arquitectura Propuesta",
    icon: "🏗️",
  },
  {
    id: "local",
    title: "Mejor Modelo LOCAL",
    icon: "🖥️",
  },
  {
    id: "api",
    title: "Mejor Modelo API",
    icon: "☁️",
  },
  {
    id: "comparativa",
    title: "Comparativa Completa",
    icon: "📊",
  },
  {
    id: "pipeline",
    title: "Pipeline Técnico",
    icon: "⚙️",
  },
  {
    id: "datasets",
    title: "Datasets Disponibles",
    icon: "📦",
  },
  {
    id: "conclusion",
    title: "Conclusión y Plan",
    icon: "🚀",
  },
];

const RepoAnalysis = () => (
  <div className="space-y-6">
    <div className="p-5 rounded-xl" style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)" }}>
      <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#22c55e", marginBottom: 12 }}>Plate-Reader — Análisis del Repo</h3>
      <p style={{ lineHeight: 1.7, color: "#d4d4d4" }}>
        Tu proyecto es un <strong>ALPR</strong> (Automatic License Plate Recognition) muy bien armado.
        Usa un pipeline de 2 etapas: <strong>YOLOv11-m</strong> para detectar la patente en la imagen (GPU, ~5-15ms)
        y luego <strong>fast-plate-ocr</strong> (modelo CCT) para leer los caracteres (~0.5ms).
        99.51% de accuracy por caracter en patentes argentinas.
      </p>
    </div>
    <div className="grid grid-cols-2 gap-3">
      {[
        { label: "Backend", val: "FastAPI + Uvicorn + CUDA 12.6" },
        { label: "Frontend", val: "React 18 + TypeScript + Tailwind v4" },
        { label: "Infra", val: "Docker + Docker Compose + GPU NVIDIA" },
        { label: "Modelos", val: "YOLO detect → OCR read (2 etapas)" },
      ].map((item) => (
        <div key={item.label} className="p-4 rounded-lg" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 1, color: "#737373", marginBottom: 4 }}>{item.label}</div>
          <div style={{ fontSize: "0.9rem", color: "#e5e5e5", fontWeight: 500 }}>{item.val}</div>
        </div>
      ))}
    </div>
    <div className="p-5 rounded-xl" style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.2)" }}>
      <h4 style={{ fontWeight: 700, color: "#60a5fa", marginBottom: 8 }}>Lo que se reutiliza para el nuevo proyecto</h4>
      <p style={{ lineHeight: 1.7, color: "#d4d4d4" }}>
        La arquitectura base (Docker + FastAPI + React) es perfectamente reutilizable.
        Lo que cambia es el <em>pipeline de IA</em>: en lugar de "detectar patente → leer texto",
        pasa a ser "detectar zonas dañadas → describir daños con un modelo de visión-lenguaje".
        El frontend necesita adaptarse para mostrar descripciones detalladas, mapas de daño sobre la imagen,
        y niveles de severidad en lugar de solo un texto de patente.
      </p>
    </div>
  </div>
);

const ConceptoSection = () => (
  <div className="space-y-6">
    <div className="p-5 rounded-xl" style={{ background: "rgba(168,85,247,0.08)", border: "1px solid rgba(168,85,247,0.2)" }}>
      <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#a855f7", marginBottom: 12 }}>¿Es posible? → SÍ, absolutamente</h3>
      <p style={{ lineHeight: 1.7, color: "#d4d4d4" }}>
        El análisis de daños vehiculares con IA es un campo maduro. Empresas como <strong>Monk AI</strong>,
        <strong> Inspektlabs</strong>, <strong>Ravin.AI</strong> y <strong>Tchek</strong> ya lo hacen en producción
        con 95%+ de precisión. La diferencia es que ellos cobran miles de dólares al mes.
        Con modelos open-source actuales se puede armar algo muy competitivo.
      </p>
    </div>
    <h4 style={{ fontWeight: 700, color: "#e5e5e5", marginBottom: 8 }}>El problema es más complejo que leer patentes</h4>
    <div className="space-y-3">
      {[
        {
          title: "Plate-Reader (tu proyecto actual)",
          desc: "Tarea binaria: ¿hay patente? → Leer 7 caracteres. Output determinístico y verificable.",
          color: "#22c55e",
        },
        {
          title: "Crash-Reader (proyecto nuevo)",
          desc: "Tarea abierta: detectar N tipos de daño, localizar en la imagen, describir severidad, generar reporte en lenguaje natural. Output rico y subjetivo.",
          color: "#f59e0b",
        },
      ].map((item) => (
        <div key={item.title} className="p-4 rounded-lg" style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${item.color}33` }}>
          <div style={{ fontWeight: 700, color: item.color, marginBottom: 4 }}>{item.title}</div>
          <div style={{ color: "#a3a3a3", lineHeight: 1.6 }}>{item.desc}</div>
        </div>
      ))}
    </div>
    <div className="p-5 rounded-xl" style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)" }}>
      <h4 style={{ fontWeight: 700, color: "#ef4444", marginBottom: 8 }}>Tipos de daño detectables</h4>
      <div className="flex flex-wrap gap-2 mt-3">
        {["Abolladura/Dent", "Rayón/Scratch", "Vidrio roto", "Óptica rota", "Neumático desinflado", "Parachoques dañado", "Grieta/Crack", "Pintura descascarada", "Panel deformado", "Puerta dañada", "Capó hundido", "Espejo roto", "Corrosión/Óxido", "Marco torcido", "Daño estructural"].map((t) => (
          <span key={t} className="px-3 py-1 rounded-full" style={{ background: "rgba(239,68,68,0.12)", color: "#fca5a5", fontSize: "0.8rem", border: "1px solid rgba(239,68,68,0.2)" }}>{t}</span>
        ))}
      </div>
    </div>
  </div>
);

const ArquitecturaSection = () => (
  <div className="space-y-6">
    <div className="p-5 rounded-xl" style={{ background: "rgba(14,165,233,0.08)", border: "1px solid rgba(14,165,233,0.2)" }}>
      <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0ea5e9", marginBottom: 12 }}>Pipeline de 3 Etapas (Híbrido)</h3>
      <p style={{ color: "#d4d4d4", lineHeight: 1.7 }}>
        La arquitectura óptima combina un modelo de detección rápido (YOLO) para localizar y clasificar daños,
        con un modelo de visión-lenguaje (VLM) para generar descripciones detalladas en español.
      </p>
    </div>
    <div className="space-y-2">
      {[
        { step: "1", title: "DETECCIÓN (YOLO)", desc: "YOLOv11 fine-tuneado con dataset CarDD. Detecta y segmenta 6+ tipos de daño con bounding boxes/masks. GPU, ~10-30ms.", color: "#f59e0b", tech: "ultralytics/YOLO11-seg · harpreetsahota/car-dd-segmentation-yolov11" },
        { step: "2", title: "CROP + CONTEXTO", desc: "Recortar cada zona detectada con padding. Armar contexto: tipo de daño, ubicación en el vehículo, confianza de detección.", color: "#0ea5e9", tech: "OpenCV + NumPy (mismo stack que tu proyecto)" },
        { step: "3", title: "DESCRIPCIÓN (VLM)", desc: "Modelo de visión-lenguaje analiza cada crop + la imagen completa y genera una descripción detallada de los daños en español.", color: "#a855f7", tech: "LOCAL: Qwen3-VL / Gemma 4 · API: Gemini 3 Flash / Claude Sonnet 4.6" },
      ].map((item) => (
        <div key={item.step} className="p-5 rounded-xl flex gap-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <div className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `${item.color}22`, border: `2px solid ${item.color}` }}>
            <span style={{ fontSize: "1.2rem", fontWeight: 900, color: item.color }}>{item.step}</span>
          </div>
          <div className="flex-1">
            <div style={{ fontWeight: 700, color: item.color }}>{item.title}</div>
            <div style={{ color: "#d4d4d4", lineHeight: 1.6, marginTop: 4 }}>{item.desc}</div>
            <div style={{ color: "#737373", fontSize: "0.8rem", marginTop: 6, fontFamily: "monospace" }}>{item.tech}</div>
          </div>
        </div>
      ))}
    </div>
    <div className="p-4 rounded-lg" style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.15)" }}>
      <p style={{ color: "#86efac", fontWeight: 600, fontSize: "0.9rem" }}>
        ¿Por qué 2 modelos y no solo un VLM? Porque YOLO es ~100x más rápido para localizar daños.
        El VLM solo se usa para la descripción en lenguaje natural, donde realmente brilla.
        Esto baja el costo API drásticamente y permite el modo offline con YOLO solo.
      </p>
    </div>
  </div>
);

const LocalModelSection = () => (
  <div className="space-y-6">
    <div className="p-5 rounded-xl" style={{ background: "linear-gradient(135deg, rgba(168,85,247,0.1), rgba(59,130,246,0.1))", border: "1px solid rgba(168,85,247,0.2)" }}>
      <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#c084fc", marginBottom: 4 }}>Ganador LOCAL: Qwen3-VL 8B</h3>
      <p style={{ color: "#a3a3a3", fontSize: "0.85rem" }}>El mejor equilibrio entre calidad, velocidad y VRAM para correr en tu RTX 3090</p>
    </div>

    <div className="space-y-3">
      <h4 style={{ fontWeight: 700, color: "#e5e5e5" }}>Top 5 modelos locales analizados</h4>
      {[
        {
          name: "Qwen3-VL 8B ⭐ RECOMENDADO",
          vram: "~8-10 GB (Q4_K_M)",
          pros: "El mejor VLM open-source 2026. Supera a Qwen2.5-VL en todos los benchmarks. OCR excelente, razonamiento visual fuerte. Soporte nativo en Ollama. 32 idiomas OCR. Resolución dinámica.",
          cons: "Requiere mmproj separado en llama.cpp. En Q4 pierde algo de precisión en detalles finos.",
          score: "9.2",
          color: "#a855f7",
        },
        {
          name: "Gemma 4 12B",
          vram: "~10-14 GB (Q4)",
          pros: "Recién lanzado (abril 2026). Visión nativa, Apache 2.0, excelente razonamiento. Soporte multimodal integrado desde el inicio.",
          cons: "Muy nuevo, comunidad aún adoptando. Soporte Ollama puede tardar en estabilizarse.",
          score: "8.8",
          color: "#0ea5e9",
        },
        {
          name: "Qwen 3.5 (early fusion)",
          vram: "~8-16 GB según variante",
          pros: "Visión integrada en la arquitectura base (no es un adapter). Rendimiento teórico superior. 201 idiomas.",
          cons: "NO funciona para visión en Ollama (abril 2026). Requiere llama.cpp directo.",
          score: "8.5",
          color: "#22c55e",
        },
        {
          name: "Gemma 3 27B",
          vram: "~18-22 GB (Q4)",
          pros: "Excelente calidad, 128k contexto, soporta imágenes bien. Funciona en single GPU.",
          cons: "Imágenes se redimensionan a 896×896 (pierde detalle fino). VRAM alto.",
          score: "8.0",
          color: "#f59e0b",
        },
        {
          name: "LLaVA-OneVision 7B",
          vram: "~6-8 GB",
          pros: "Liviano, multi-imagen, buena base. Fácil de correr en Ollama.",
          cons: "Superado por Qwen3-VL y Gemma en benchmarks 2026. Ya no es state-of-the-art.",
          score: "6.5",
          color: "#737373",
        },
      ].map((m) => (
        <div key={m.name} className="p-4 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${m.color}33` }}>
          <div className="flex justify-between items-start mb-2">
            <div style={{ fontWeight: 700, color: m.color }}>{m.name}</div>
            <div className="px-2 py-0.5 rounded" style={{ background: `${m.color}22`, color: m.color, fontSize: "0.8rem", fontWeight: 700 }}>{m.score}/10</div>
          </div>
          <div style={{ fontSize: "0.8rem", color: "#737373", marginBottom: 6 }}>VRAM: {m.vram}</div>
          <div style={{ fontSize: "0.85rem", color: "#86efac", marginBottom: 4 }}>✅ {m.pros}</div>
          <div style={{ fontSize: "0.85rem", color: "#fca5a5" }}>⚠️ {m.cons}</div>
        </div>
      ))}
    </div>

    <div className="p-5 rounded-xl" style={{ background: "rgba(168,85,247,0.06)", border: "1px solid rgba(168,85,247,0.2)" }}>
      <h4 style={{ fontWeight: 700, color: "#c084fc", marginBottom: 8 }}>Setup recomendado con tu RTX 3090 (24GB VRAM)</h4>
      <div style={{ fontFamily: "monospace", fontSize: "0.85rem", color: "#d4d4d4", lineHeight: 1.8 }}>
        <div>YOLO11-seg (CarDD): ~2 GB VRAM</div>
        <div>Qwen3-VL 8B Q4_K_M: ~10 GB VRAM</div>
        <div style={{ color: "#22c55e", fontWeight: 700, marginTop: 4 }}>Total: ~12 GB → Te sobra VRAM para ambos modelos simultáneamente</div>
      </div>
    </div>
  </div>
);

const ApiModelSection = () => (
  <div className="space-y-6">
    <div className="p-5 rounded-xl" style={{ background: "linear-gradient(135deg, rgba(234,179,8,0.1), rgba(239,68,68,0.1))", border: "1px solid rgba(234,179,8,0.2)" }}>
      <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#eab308", marginBottom: 4 }}>Ganador API: Gemini 3 Flash (costo) / Claude Sonnet 4.6 (calidad)</h3>
      <p style={{ color: "#a3a3a3", fontSize: "0.85rem" }}>Depende de si priorizás costo o calidad de descripción</p>
    </div>

    <div className="space-y-3">
      {[
        {
          name: "Gemini 3 Flash ⭐ MEJOR COSTO",
          price: "$0.50 / $3.00 por 1M tokens",
          pros: "Absurdamente barato. Visión excelente (MMMU Pro 79%). Velocidad altísima. Ideal para alto volumen.",
          cons: "Descripciones a veces más superficiales que Claude/GPT. Ecosystem Google.",
          best: "Alto volumen, presupuesto limitado, ~$0.001 por imagen",
          color: "#eab308",
        },
        {
          name: "Claude Sonnet 4.6 ⭐ MEJOR CALIDAD/PRECIO",
          price: "$3 / $15 por 1M tokens",
          pros: "Descripciones en español impecables. Razonamiento visual profundo. Excelente para reportes detallados. SWE-bench 79.6%.",
          cons: "6x más caro que Gemini Flash. Rate limits en picos.",
          best: "Reportes de calidad profesional, ~$0.01 por imagen",
          color: "#a855f7",
        },
        {
          name: "GPT-5.2",
          price: "$1.75 / $14 por 1M tokens",
          pros: "Sólido en visión. Buena API ecosystem. MMMU Pro ~66%.",
          cons: "No lidera en visión vs Gemini. Precio similar a Claude con menor calidad de descripción.",
          best: "Si ya usás OpenAI ecosystem",
          color: "#0ea5e9",
        },
        {
          name: "Gemini 3.1 Pro",
          price: "$2 / $12 por 1M tokens",
          pros: "Máxima calidad de Google. MMMU Pro top. Mejor razonamiento abstracto (ARC-AGI-2: 77.1%).",
          cons: "2-4x más caro que Flash. Para este caso de uso, Flash alcanza.",
          best: "Cuando necesitás la máxima precisión técnica",
          color: "#22c55e",
        },
      ].map((m) => (
        <div key={m.name} className="p-4 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${m.color}33` }}>
          <div style={{ fontWeight: 700, color: m.color, marginBottom: 4 }}>{m.name}</div>
          <div style={{ fontSize: "0.8rem", color: "#737373", marginBottom: 6, fontFamily: "monospace" }}>{m.price}</div>
          <div style={{ fontSize: "0.85rem", color: "#86efac", marginBottom: 4 }}>✅ {m.pros}</div>
          <div style={{ fontSize: "0.85rem", color: "#fca5a5", marginBottom: 4 }}>⚠️ {m.cons}</div>
          <div style={{ fontSize: "0.85rem", color: "#fde68a" }}>🎯 Ideal: {m.best}</div>
        </div>
      ))}
    </div>
  </div>
);

const ComparativaSection = () => {
  const data = [
    { criterio: "Costo por imagen", local: "~$0 (solo electricidad)", api_eco: "~$0.001 (Gemini Flash)", api_prem: "~$0.01 (Claude Sonnet)" },
    { criterio: "Latencia total", local: "~2-5 seg (YOLO+VLM)", api_eco: "~1-3 seg (red+YOLO+API)", api_prem: "~2-4 seg" },
    { criterio: "Calidad descripción", local: "Buena (8/10)", api_eco: "Muy buena (8.5/10)", api_prem: "Excelente (9.5/10)" },
    { criterio: "Privacidad", local: "Total (offline)", api_eco: "Datos salen a Google", api_prem: "Datos salen a Anthropic" },
    { criterio: "Escalabilidad", local: "Limitada a GPU", api_eco: "Ilimitada", api_prem: "Ilimitada" },
    { criterio: "VRAM necesaria", local: "~12 GB mínimo", api_eco: "Solo ~2 GB (YOLO)", api_prem: "Solo ~2 GB (YOLO)" },
    { criterio: "Español nativo", local: "Bueno (Qwen3-VL)", api_eco: "Bueno (Gemini)", api_prem: "Excelente (Claude)" },
    { criterio: "Offline", local: "✅ Sí", api_eco: "❌ No", api_prem: "❌ No" },
  ];

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
          <thead>
            <tr style={{ background: "rgba(255,255,255,0.06)" }}>
              <th style={{ padding: "12px 16px", textAlign: "left", color: "#a3a3a3", fontWeight: 600 }}>Criterio</th>
              <th style={{ padding: "12px 16px", textAlign: "left", color: "#a855f7", fontWeight: 700 }}>Local (Qwen3-VL)</th>
              <th style={{ padding: "12px 16px", textAlign: "left", color: "#eab308", fontWeight: 700 }}>API Eco (Gemini)</th>
              <th style={{ padding: "12px 16px", textAlign: "left", color: "#0ea5e9", fontWeight: 700 }}>API Premium (Claude)</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={row.criterio} style={{ background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.02)", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                <td style={{ padding: "10px 16px", color: "#d4d4d4", fontWeight: 600 }}>{row.criterio}</td>
                <td style={{ padding: "10px 16px", color: "#d4d4d4" }}>{row.local}</td>
                <td style={{ padding: "10px 16px", color: "#d4d4d4" }}>{row.api_eco}</td>
                <td style={{ padding: "10px 16px", color: "#d4d4d4" }}>{row.api_prem}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="p-4 rounded-xl" style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.15)" }}>
        <p style={{ color: "#86efac", fontWeight: 600, fontSize: "0.9rem", lineHeight: 1.6 }}>
          Mi recomendación: empezá con el modo <strong>híbrido</strong>. YOLO siempre local (ya tenés RTX 3090),
          y la descripción VLM con opción configurable: local (Qwen3-VL) para desarrollo y privacidad,
          y API (Gemini Flash o Claude) para producción y máxima calidad.
          Así el usuario elige según su caso de uso.
        </p>
      </div>
    </div>
  );
};

const PipelineSection = () => (
  <div className="space-y-6">
    <div className="p-5 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)" }}>
      <pre style={{ color: "#d4d4d4", fontSize: "0.8rem", lineHeight: 1.8, overflow: "auto", whiteSpace: "pre-wrap" }}>
{`Imagen auto chocado (upload)
    │
    ▼
┌──────────────────────────────┐
│  ETAPA 1: YOLOv11-seg (GPU)  │ ← ~10-30ms
│  Detección + Segmentación     │
│  Output: bounding boxes,      │
│  masks, clases, confianzas    │
└──────────────────────────────┘
    │
    ▼
┌──────────────────────────────┐
│  ETAPA 2: Crop + Preproceso  │ ← ~5ms
│  Recortar cada zona dañada    │
│  con 10% padding              │
│  + imagen completa resized    │
└──────────────────────────────┘
    │
    ▼
┌──────────────────────────────┐
│  ETAPA 3: VLM Descripción    │ ← 1-5 seg
│                               │
│  MODO LOCAL:                  │
│  Qwen3-VL 8B via Ollama      │
│                               │
│  MODO API:                    │
│  Gemini Flash / Claude Sonnet │
│                               │
│  Prompt estructurado →        │
│  JSON con descripción         │
└──────────────────────────────┘
    │
    ▼
┌──────────────────────────────┐
│  OUTPUT FINAL                 │
│  • Imagen anotada con boxes   │
│  • Lista de daños detectados  │
│  • Descripción en español     │
│  • Nivel de severidad (1-5)   │
│  • Zona del vehículo afectada │
│  • Recomendaciones de reparo  │
└──────────────────────────────┘`}
      </pre>
    </div>

    <div className="p-5 rounded-xl" style={{ background: "rgba(168,85,247,0.06)", border: "1px solid rgba(168,85,247,0.15)" }}>
      <h4 style={{ fontWeight: 700, color: "#c084fc", marginBottom: 8 }}>Prompt ejemplo para el VLM</h4>
      <pre style={{ color: "#d4d4d4", fontSize: "0.78rem", lineHeight: 1.6, overflow: "auto", whiteSpace: "pre-wrap", fontFamily: "monospace" }}>
{`Sos un perito automotor experto. Analizá esta imagen de un
vehículo dañado. El sistema YOLO detectó los siguientes
daños: {detections_json}.

Para cada daño, proporcioná en JSON:
{
  "daños": [{
    "tipo": "abolladura|rayón|vidrio_roto|...",
    "zona_vehiculo": "puerta_delantera_izq|capó|...",
    "severidad": 1-5,
    "descripcion": "Descripción detallada del daño...",
    "dimension_aprox": "15x10 cm aprox",
    "afecta_estructura": true|false,
    "requiere": "chapa_y_pintura|reemplazo|pulido|..."
  }],
  "resumen_general": "Descripción general del estado...",
  "nivel_urgencia": "bajo|medio|alto|crítico"
}`}
      </pre>
    </div>

    <div className="p-4 rounded-xl" style={{ background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.15)" }}>
      <h4 style={{ fontWeight: 700, color: "#60a5fa", marginBottom: 8 }}>Estructura del proyecto (similar a tu repo)</h4>
      <pre style={{ color: "#a3a3a3", fontSize: "0.78rem", lineHeight: 1.6, overflow: "auto", whiteSpace: "pre-wrap" }}>
{`crash-reader/
├── docker-compose.yml
├── Makefile
├── .env.example
├── backend/
│   ├── Dockerfile              # CUDA 12.6 + Python 3.11
│   ├── app/
│   │   ├── main.py             # FastAPI factory
│   │   ├── config.py           # Config (prefijo CRASH_)
│   │   ├── api/v1/
│   │   │   ├── damage.py       # POST /detect
│   │   │   └── health.py
│   │   ├── services/
│   │   │   ├── damage_detector.py  # YOLOv11-seg
│   │   │   ├── damage_describer.py # VLM (local/api)
│   │   │   └── pipeline.py         # Orquestador
│   │   └── models/schemas.py
├── frontend/
│   └── src/components/
│       ├── ImageUploader.tsx
│       ├── DamageOverlay.tsx    # Boxes sobre imagen
│       ├── DamageReport.tsx     # Descripción detallada
│       └── SeverityBadge.tsx
├── models/
│   └── yolo_car_damage.pt      # YOLOv11 fine-tuned
└── ollama/                     # Config Ollama (modo local)
    └── Modelfile`}
      </pre>
    </div>
  </div>
);

const DatasetsSection = () => (
  <div className="space-y-4">
    <div className="space-y-3">
      {[
        {
          name: "CarDD (Car Damage Detection)",
          desc: "13,945 imágenes de alta resolución, 8 categorías de daño. Soporta clasificación, detección, segmentación de instancias. El dataset académico más completo.",
          url: "Paper + GitHub (VehiDE dataset)",
          color: "#22c55e",
        },
        {
          name: "harpreetsahota/car-dd-segmentation-yolov11",
          desc: "Modelo YOLOv11 ya fine-tuneado con CarDD. Detecta: crack, dent, glass shatter, lamp broken, scratch, tire flat. Listo para usar.",
          url: "huggingface.co/harpreetsahota/car-dd-segmentation-yolov11",
          color: "#a855f7",
        },
        {
          name: "ReverendBayes/YOLO11m-Car-Damage-Detector",
          desc: "YOLO11m custom: 99% en vidrio roto, 96% en neumático desinflado. Optimizado para inspecciones tipo BMW. GitHub abierto.",
          url: "github.com/ReverendBayes/YOLO11m-Car-Damage-Detector",
          color: "#0ea5e9",
        },
        {
          name: "Roboflow Car Damage Datasets",
          desc: "Múltiples datasets comunitarios con anotaciones YOLOv11. Exportables en todos los formatos. Fácil augmentación.",
          url: "universe.roboflow.com (buscar 'car damage')",
          color: "#eab308",
        },
        {
          name: "SaiVaibhavS/comprehensive-car-damage",
          desc: "Dataset comprehensivo en HuggingFace. Múltiples ángulos y tipos de daño.",
          url: "huggingface.co/datasets/SaiVaibhavS/comprehensive-car-damage",
          color: "#f59e0b",
        },
      ].map((d) => (
        <div key={d.name} className="p-4 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${d.color}33` }}>
          <div style={{ fontWeight: 700, color: d.color, marginBottom: 4 }}>{d.name}</div>
          <div style={{ color: "#d4d4d4", fontSize: "0.85rem", lineHeight: 1.6, marginBottom: 6 }}>{d.desc}</div>
          <div style={{ color: "#737373", fontSize: "0.78rem", fontFamily: "monospace" }}>{d.url}</div>
        </div>
      ))}
    </div>
    <div className="p-4 rounded-xl" style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)" }}>
      <p style={{ color: "#fca5a5", fontWeight: 600, fontSize: "0.9rem" }}>
        Tip: el modelo de harpreetsahota ya viene pre-entrenado con CarDD y funciona con YOLOv11.
        Podrías arrancarlo sin entrenar nada, igual que usaste el YOLO pre-entrenado de morsetechlab para patentes.
      </p>
    </div>
  </div>
);

const ConclusionSection = () => (
  <div className="space-y-6">
    <div className="p-5 rounded-xl" style={{ background: "linear-gradient(135deg, rgba(34,197,94,0.1), rgba(59,130,246,0.1))", border: "1px solid rgba(34,197,94,0.2)" }}>
      <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#22c55e", marginBottom: 12 }}>Veredicto: 100% factible, y podés arrancar YA</h3>
      <p style={{ color: "#d4d4d4", lineHeight: 1.7 }}>
        Tenés todo lo necesario: la experiencia con Docker+FastAPI+React de tu plate-reader,
        modelos YOLO pre-entrenados para daños vehiculares listos para descargar,
        y VLMs open-source (Qwen3-VL) que corren en tu RTX 3090 con VRAM de sobra.
      </p>
    </div>

    <div className="space-y-3">
      <h4 style={{ fontWeight: 700, color: "#e5e5e5" }}>Plan de implementación sugerido</h4>
      {[
        { fase: "Fase 1 (1-2 días)", desc: "Fork tu plate-reader. Reemplazar YOLO de patentes por harpreetsahota/car-dd-segmentation-yolov11. Verificar que detecta daños correctamente. Adaptar el endpoint /detect.", color: "#22c55e" },
        { fase: "Fase 2 (2-3 días)", desc: "Integrar Qwen3-VL via Ollama como servicio de descripción. Crear el prompt estructurado para generar JSON con la descripción de daños. Testear con 20-30 imágenes.", color: "#0ea5e9" },
        { fase: "Fase 3 (1-2 días)", desc: "Agregar modo API (Gemini Flash y/o Claude Sonnet) como alternativa al modo local. Variable de entorno CRASH_VLM_MODE=local|gemini|claude.", color: "#a855f7" },
        { fase: "Fase 4 (2-3 días)", desc: "Adaptar el frontend: overlay de bounding boxes sobre la imagen, reporte de daños con severidad, badges de color, descarga de reporte PDF.", color: "#f59e0b" },
        { fase: "Fase 5 (opcional)", desc: "Fine-tunear YOLO con más datos (Roboflow). Fine-tunear Qwen3-VL con LoRA para reportes automotores. Agregar estimación de costo de reparación.", color: "#ef4444" },
      ].map((f) => (
        <div key={f.fase} className="p-4 rounded-lg flex gap-4" style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${f.color}33` }}>
          <div style={{ fontWeight: 700, color: f.color, minWidth: 120, fontSize: "0.9rem" }}>{f.fase}</div>
          <div style={{ color: "#d4d4d4", fontSize: "0.85rem", lineHeight: 1.6 }}>{f.desc}</div>
        </div>
      ))}
    </div>

    <div className="grid grid-cols-2 gap-3">
      <div className="p-4 rounded-xl" style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.15)" }}>
        <div style={{ color: "#22c55e", fontWeight: 700, marginBottom: 4 }}>Costo total del stack</div>
        <div style={{ color: "#d4d4d4", fontSize: "0.9rem" }}>$0 (todo open-source)</div>
        <div style={{ color: "#a3a3a3", fontSize: "0.8rem" }}>Solo electricidad GPU</div>
      </div>
      <div className="p-4 rounded-xl" style={{ background: "rgba(168,85,247,0.06)", border: "1px solid rgba(168,85,247,0.15)" }}>
        <div style={{ color: "#a855f7", fontWeight: 700, marginBottom: 4 }}>Tiempo estimado</div>
        <div style={{ color: "#d4d4d4", fontSize: "0.9rem" }}>~1-2 semanas</div>
        <div style={{ color: "#a3a3a3", fontSize: "0.8rem" }}>MVP funcional</div>
      </div>
    </div>
  </div>
);

const sectionComponents = {
  repo: RepoAnalysis,
  concepto: ConceptoSection,
  arquitectura: ArquitecturaSection,
  local: LocalModelSection,
  api: ApiModelSection,
  comparativa: ComparativaSection,
  pipeline: PipelineSection,
  datasets: DatasetsSection,
  conclusion: ConclusionSection,
};

export default function CrashReaderAnalysis() {
  const [activeSection, setActiveSection] = useState("repo");
  const ActiveComponent = sectionComponents[activeSection];

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#fafafa", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "32px 16px" }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <span style={{ fontSize: "2rem" }}>🚗💥</span>
            <h1 style={{ fontSize: "1.8rem", fontWeight: 800, background: "linear-gradient(135deg, #ef4444, #f59e0b)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Crash-Reader
            </h1>
          </div>
          <p style={{ color: "#737373", fontSize: "0.95rem" }}>
            Análisis exhaustivo — De plate-reader a un sistema de detección y descripción de daños vehiculares con IA
          </p>
        </div>

        {/* Navigation */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 24 }}>
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              style={{
                padding: "8px 14px",
                borderRadius: 10,
                border: activeSection === s.id ? "1px solid rgba(168,85,247,0.5)" : "1px solid rgba(255,255,255,0.08)",
                background: activeSection === s.id ? "rgba(168,85,247,0.15)" : "rgba(255,255,255,0.03)",
                color: activeSection === s.id ? "#c084fc" : "#a3a3a3",
                cursor: "pointer",
                fontSize: "0.8rem",
                fontWeight: activeSection === s.id ? 700 : 500,
                transition: "all 0.2s",
              }}
            >
              {s.icon} {s.title}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ minHeight: 400 }}>
          <ActiveComponent />
        </div>

        {/* Footer */}
        <div style={{ marginTop: 40, padding: "16px 0", borderTop: "1px solid rgba(255,255,255,0.06)", textAlign: "center" }}>
          <p style={{ color: "#525252", fontSize: "0.78rem" }}>
            Análisis basado en investigación actualizada a abril 2026 — Modelos, precios y benchmarks verificados
          </p>
        </div>
      </div>
    </div>
  );
}
