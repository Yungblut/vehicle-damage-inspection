# Crash Reader

Sistema de inspección de daños vehiculares con inteligencia artificial. Analiza imágenes de autos chocados y genera reportes profesionales detallados en español.

Combina un ensemble de modelos YOLO (detección + segmentación) con modelos de visión-lenguaje (VLMs) para localizar, clasificar y describir daños vehiculares automáticamente.

<p align="center">
  <img src="docs/screenshots/landing.png" alt="Crash Reader - Landing" width="700" />
</p>

---

## Screenshots

### Landing — Selector de modelo + upload
![Landing](docs/screenshots/landing.png)

### Análisis de impacto lateral — Abolladuras detectadas con overlay interactivo
![Resultados lateral](docs/screenshots/results-lateral.png)

### Análisis de impacto trasero — Óptica rota + parachoques dañado
![Resultados trasero](docs/screenshots/results-rear.png)

### Detección de inundación — Urgencia crítica con observaciones del VLM
![Resultados inundación](docs/screenshots/results-flood.png)

---

## Cómo funciona

```
Imagen del vehículo (upload)
    │
    ▼
┌──────────────────────────────────────────┐
│  ENSEMBLE YOLO (GPU, ~50-100ms)          │
│                                          │
│  Modelo A: harpreetsahota YOLOv11-seg    │
│    Segmentación a 1024px (masks pixel)   │
│    Alta precisión en vidrio/ópticas      │
│                                          │
│  Modelo B: ReverendBayes YOLO11m         │
│    Detección a 640px (bboxes)            │
│    Mejor recall, detecta más daños       │
│                                          │
│  → Merge por IoU: unión + deduplicación  │
└──────────────────────────────────────────┘
    │
    ▼
┌──────────────────────────────────────────┐
│  VISUAL PROMPTING B+ (~5ms)              │
│  Dibuja boxes semi-transparentes         │
│  numerados sobre la imagen para          │
│  guiar la atención del VLM              │
└──────────────────────────────────────────┘
    │
    ▼
┌──────────────────────────────────────────┐
│  VLM DESCRIPCIÓN (5-30 seg)             │
│                                          │
│  LOCAL (seleccionable):                  │
│   • Gemma 3 12B (default, 10GB VRAM)    │
│   • Gemma 4 26B MoE (mejor calidad)     │
│   • Qwen2.5-VL 7B (básico)             │
│                                          │
│  API (seleccionable):                    │
│   • Claude Sonnet 4.6                    │
│   • Gemini 2.5 Flash                     │
│   • GPT-4o                               │
└──────────────────────────────────────────┘
    │
    ▼
┌──────────────────────────────────────────┐
│  REPORTE                                 │
│  • Info del vehículo (tipo, color, vista)│
│  • Daños: tipo, zona, severidad 1-5,    │
│    descripción, dimensión, reparación    │
│  • Daños adicionales detectados por VLM  │
│  • Resumen + urgencia + recomendación   │
│  • Imagen con overlay interactivo        │
└──────────────────────────────────────────┘
```

---

## Quick Start

### Requisitos

- Docker + Docker Compose
- NVIDIA GPU con drivers (CUDA compatible)
- [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/install-guide.html)
- Ollama instalado en el host (para modelos locales)

### Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/Yungblut/crash-reader.git
cd crash-reader

# 2. Configurar
cp .env.example .env

# 3. Descargar modelos YOLO (si no están en models/)
python backend/scripts/download_model.py

# 4. Descargar VLM local
ollama pull gemma3:12b
```

### Levantar

```bash
# Backend + Frontend (usa Ollama del host)
make up-build

# Abrir http://localhost:3000
```

### Modelos VLM opcionales

```bash
ollama pull gemma4:26b      # Mejor calidad local (17GB VRAM)
ollama pull qwen2.5vl:7b    # Alternativa liviana (6GB VRAM)
```

---

## Modelos VLM disponibles

Seleccionables desde el frontend:

| Modo | Modelo | Costo | Latencia | Calidad | VRAM |
|------|--------|-------|----------|---------|------|
| `ollama:gemma3:12b` | Gemma 3 12B (default) | Gratis | ~9s | Alta | 10 GB |
| `ollama:gemma4:26b` | Gemma 4 26B MoE | Gratis | ~13s | Muy alta | 17 GB |
| `ollama:qwen2.5vl:7b` | Qwen2.5-VL 7B | Gratis | ~6s | Básica | 6 GB |
| `yolo_only` | Sin VLM | Gratis | <1s | Solo detección | 0 GB |
| `claude` | Claude Sonnet 4.6 | ~$0.01/img | ~3s | Excelente | 0 GB |
| `gemini` | Gemini 2.5 Flash | ~$0.001/img | ~2s | Alta | 0 GB |
| `openai` | GPT-4o | ~$0.008/img | ~3s | Muy alta | 0 GB |

---

## Ensemble YOLO

El sistema corre **2 modelos YOLO en paralelo** y fusiona los resultados por IoU:

| Modelo | Tipo | Resolución | Fortaleza |
|--------|------|------------|-----------|
| harpreetsahota YOLOv11-seg | Segmentación | 1024px | Masks pixel-level, alta precisión en vidrio/ópticas |
| ReverendBayes YOLO11m | Detección | 640px | Mejor recall, detecta daños que el otro no ve |

**Resultado**: 27 detecciones en benchmark de 14 imágenes (vs 7 con un solo modelo).

### Clases de daño detectadas

| Clase | Descripción |
|-------|-------------|
| `crack` | Grietas en carrocería |
| `dent` | Abolladuras |
| `glass_shatter` | Vidrios rotos o estrellados |
| `lamp_broken` | Ópticas y faros dañados |
| `scratch` | Rayones |
| `tire_flat` | Neumáticos desinflados |

---

## Escala de severidad

| Nivel | Descripción | Color |
|-------|-------------|-------|
| 1 | Cosmético menor | Verde |
| 2 | Cosmético notable | Lima |
| 3 | Funcional leve | Ámbar |
| 4 | Funcional grave | Naranja |
| 5 | Estructural / seguridad | Rojo |

---

## API

### Analizar imagen

```
POST /api/v1/damage/analyze?vlm_mode=ollama:gemma3:12b
Content-Type: multipart/form-data
Body: image=<archivo>
```

Respuesta:
```json
{
  "success": true,
  "vehicle": {
    "vehicle_type": "sedan",
    "main_color": "blanco",
    "view_angle": "lateral_izq"
  },
  "damages": [
    {
      "damage_type": "abolladura",
      "vehicle_zone": "puerta_del_izq",
      "description": "Abolladura de aproximadamente 20x15cm...",
      "severity": 3,
      "severity_label": "funcional leve",
      "bounding_box": { "x1": 234, "y1": 120, "x2": 567, "y2": 345, "confidence": 0.92 },
      "approximate_size": "20x15 cm aprox",
      "affects_structure": false,
      "repair_recommendation": "chapa_y_pintura",
      "detected_by": "ambos",
      "vlm_confidence": 0.88
    }
  ],
  "additional_damages": ["Rayón leve en el zócalo no detectado por YOLO"],
  "summary": "El vehículo presenta daños consistentes con una colisión lateral...",
  "urgency_level": "medio",
  "recommendation": "Se recomienda reparación de chapa y pintura...",
  "total_damages": 1,
  "vlm_mode": "ollama:gemma3:12b",
  "processing_time_ms": 14523.45,
  "detection_time_ms": 95.12,
  "description_time_ms": 14428.33,
  "image_dimensions": [1920, 1440]
}
```

### Otros endpoints

```
GET /api/v1/health     → Estado del sistema, GPU, modelos cargados
GET /api/v1/damage/models → Modos VLM disponibles
```

---

## Configuración

Todas las variables usan el prefijo `CRASH_`. Ver `.env.example` para la lista completa.

| Variable | Default | Descripción |
|----------|---------|-------------|
| `CRASH_VLM_MODE` | `ollama` | Provider VLM |
| `CRASH_OLLAMA_MODEL` | `gemma3:12b` | Modelo local default |
| `CRASH_OLLAMA_BASE_URL` | `http://host.docker.internal:11434` | URL de Ollama |
| `CRASH_ANNOTATE_IMAGE` | `true` | Visual prompting B+ |
| `CRASH_YOLO_ENSEMBLE` | `true` | Ensemble de 2 modelos YOLO |
| `CRASH_YOLO_IMGSZ` | `1024` | Resolución del YOLO primario |
| `CRASH_YOLO_CONFIDENCE_THRESHOLD` | `0.30` | Umbral de confianza YOLO |
| `CRASH_MAX_IMAGE_SIZE_MB` | `15` | Tamaño máximo de imagen |

---

## Estructura del proyecto

```
crash-reader/
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI factory + lifespan
│   │   ├── config.py                  # Settings (prefijo CRASH_)
│   │   ├── api/v1/
│   │   │   ├── damage.py              # POST /analyze (vlm_mode override)
│   │   │   └── health.py              # GET /health
│   │   ├── services/
│   │   │   ├── damage_detector.py     # Ensemble YOLO (2 modelos, IoU merge)
│   │   │   ├── pipeline.py            # Orquestador: Ensemble → Annotate → VLM
│   │   │   ├── image_annotator.py     # Visual prompting B+
│   │   │   ├── prompts/
│   │   │   │   └── damage_prompt.py   # System + user prompts
│   │   │   └── describers/
│   │   │       ├── base.py            # Strategy ABC
│   │   │       ├── ollama.py          # Ollama + json-repair + shared parser
│   │   │       ├── anthropic.py       # Claude API
│   │   │       ├── google.py          # Gemini API
│   │   │       ├── openai.py          # GPT API
│   │   │       └── yolo_only.py       # Fallback sin VLM
│   │   ├── models/schemas.py          # Pydantic models
│   │   └── core/                      # Exceptions, logging, image utils
│   └── tests/
├── frontend/
│   └── src/
│       ├── App.tsx                    # Layout con hero + resultados
│       ├── components/                # Header, ImageUploader, ModelSelector,
│       │                              # DamageOverlay, DamageReport, DamageCard,
│       │                              # SeverityBadge, LoadingProgress, etc.
│       ├── hooks/useDamageAnalysis.ts
│       ├── services/api.ts
│       └── types/index.ts
├── models/
│   ├── yolo_car_damage.pt             # harpreetsahota (segmentación)
│   └── yolo_reverend.pt               # ReverendBayes (detección)
├── docker-compose.yml                 # Backend + Frontend
├── docker-compose.local.yml           # + Ollama sidecar
├── Makefile
├── ANALISIS.md                        # Investigación de arquitectura
└── COMPARATIVA.md                     # Benchmark de modelos
```

---

## Benchmark de modelos

Ver [COMPARATIVA.md](COMPARATIVA.md) para el benchmark completo con 14 imágenes de test.

| Modelo | Daños detectados | Zonas correctas | Velocidad VLM | VRAM |
|--------|-----------------|-----------------|---------------|------|
| Qwen2.5-VL 7B | 13 (43%) | 50% | ~6s | 6 GB |
| **Gemma 3 12B** | 24 (80%) | 90% | ~9s | 10 GB |
| **Gemma 4 26B** | 28 (93%) | 95% | ~13s | 17 GB |
| Opus 4.6 (referencia) | ~30 (100%) | 100% | API | API |

---

## Requisitos de hardware

| Modo | GPU VRAM mínima | Notas |
|------|-----------------|-------|
| Ensemble YOLO + Gemma 4 | 21 GB | RTX 3090 recomendada |
| Ensemble YOLO + Gemma 3 | 14 GB | RTX 4070 Ti o superior |
| Ensemble YOLO + API VLM | 4 GB | Cualquier GPU CUDA |
| Solo YOLO | 4 GB | Sin descripciones VLM |

---

## Referencias

- [NVIDIA VLM Prompt Engineering Guide (2025)](https://developer.nvidia.com/blog/vision-language-model-prompt-engineering-guide)
- [Contrastive Region Guidance (ECCV 2024)](https://arxiv.org/abs/2403.02325)
- [CarDD Dataset](https://www.tandfonline.com/doi/full/10.1080/24751839.2024.2367387)
- [harpreetsahota/car-dd-segmentation-yolov11](https://huggingface.co/harpreetsahota/car-dd-segmentation-yolov11)
- [ReverendBayes/YOLO11m-Car-Damage-Detector](https://github.com/ReverendBayes/YOLO11m-Car-Damage-Detector)
- Soluciones comerciales de referencia: [Inspektlabs](https://inspektlabs.com/), [Ravin.AI](https://www.ravin.ai/), [Tchek](https://www.tchek.ai/es)

---

## Licencia

Este proyecto está licenciado bajo [AGPL-3.0](LICENSE). Si modificás el código o lo usás como servicio, debés publicar tu código fuente bajo la misma licencia.
