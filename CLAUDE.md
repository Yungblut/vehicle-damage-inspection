# Crash Reader

AI vehicle damage inspection: ensemble YOLO detection + VLM description. Spanish (Argentine) output.

## Architecture

Option B+ visual prompting pipeline with ensemble YOLO:
```
Image → Ensemble YOLO (2 models, GPU) → Draw boxes on image → VLM describes → JSON report
```
- Primary YOLO: harpreetsahota/car-dd-segmentation-yolov11 (segmentation, 1024px, masks)
- Secondary YOLO: ReverendBayes/YOLO11m-Car-Damage-Detector (detection, 640px, better recall)
- Merge: union by IoU, deduplicate, max confidence
- Toggle B+ vs B: `CRASH_ANNOTATE_IMAGE=true|false`

## Stack

- Backend: FastAPI 0.115.6 + Python 3.11 + CUDA 12.6.3
- Frontend: React 19 + TypeScript 5.7 + Vite 6 + TailwindCSS v4
- Infra: Docker Compose + Nginx 1.27 + Ollama (host or sidecar)
- JSON repair: json-repair lib for malformed VLM responses (Gemma 4 fix)

## Commands

```
make up-build         # Backend + Frontend (uses host Ollama)
make up-local-build   # Backend + Frontend + Ollama container
make test             # pytest in backend container
make download-model   # Download YOLO weights from HuggingFace
make logs-backend     # Follow backend logs
make clean            # Remove everything
```

## Env Vars (prefix CRASH_)

All config via `.env` with `CRASH_` prefix. Key vars:
- `CRASH_VLM_MODE`: ollama | gemini | claude | openai | yolo_only
- `CRASH_ANNOTATE_IMAGE`: true (B+, draw boxes) | false (B, coords only)
- `CRASH_YOLO_MODEL_PATH`: primary YOLO (harpreetsahota segmentation)
- `CRASH_YOLO_MODEL_PATH_SECONDARY`: secondary YOLO (ReverendBayes detection)
- `CRASH_YOLO_ENSEMBLE`: true (run both) | false (primary only)
- `CRASH_YOLO_IMGSZ`: 1024 (primary model input resolution)
- `CRASH_YOLO_CONFIDENCE_THRESHOLD`: 0.30 default
- `CRASH_OLLAMA_MODEL`: gemma3:12b (default local VLM)
- `CRASH_OLLAMA_BASE_URL`: http://host.docker.internal:11434 (host Ollama)
- API keys: `CRASH_ANTHROPIC_API_KEY`, `CRASH_GOOGLE_API_KEY`, `CRASH_OPENAI_API_KEY`

## Models

- **YOLO Primary**: `harpreetsahota/car-dd-segmentation-yolov11` — segmentation, 1024px, masks
- **YOLO Secondary**: `ReverendBayes/YOLO11m-Car-Damage-Detector` — detection, better recall
- **YOLO classes**: crack, dent, glass_shatter, lamp_broken, scratch, tire_flat (normalized across both models)
- **Local VLM default**: Gemma 3 12B via Ollama (~10GB VRAM)
- **Local VLM options**: Gemma 4 26B MoE (~17GB), Qwen2.5-VL 7B (~6GB)
- **API VLMs**: Claude Sonnet 4.6, Gemini 2.5 Flash, GPT-4o

## Key Files

- `backend/app/services/damage_detector.py` — Ensemble YOLO (2 models, IoU merge)
- `backend/app/services/pipeline.py` — Orchestrator (Ensemble YOLO → Annotate → VLM → Response)
- `backend/app/services/image_annotator.py` — B+ visual prompting (draws boxes on image)
- `backend/app/services/prompts/damage_prompt.py` — System + user prompt templates
- `backend/app/services/describers/` — Strategy pattern: base.py + 5 implementations
- `backend/app/services/describers/ollama.py` — Ollama client + shared _parse_vlm_response() + json-repair
- `backend/app/models/schemas.py` — All Pydantic models (DamageRegion, VehicleInfo, etc.)
- `backend/app/config.py` — Pydantic Settings with CRASH_ prefix
- `backend/app/api/v1/damage.py` — POST /analyze with vlm_mode override support
- `ANALISIS.md` — Detailed architecture research (options A-E, B+ rationale)
- `COMPARATIVA.md` — Benchmark results: YOLO, Qwen, Gemma 3, Gemma 4

## Severity Scale

1-5 integer: 1=cosmético menor, 2=cosmético notable, 3=funcional leve, 4=funcional grave, 5=estructural/seguridad

## Conventions

- Env prefix: `CRASH_`
- API versioning: `/api/v1/`
- Damage descriptions always in Spanish (Argentine)
- VLM JSON parsing: shared `_parse_vlm_response()` in `describers/ollama.py` with json-repair fallback
- YOLO class names normalized via CLASS_NAME_MAP in damage_detector.py
- Describer pattern: ABC in `base.py`, one file per provider in `describers/`
- Prompts: centralized in `prompts/damage_prompt.py`, never inline in describers
- VLM model override per request: `?vlm_mode=ollama:gemma4:26b` format
- Frontend selector sends `ollama:model_name` for specific Ollama models

## API Endpoints

```
GET  /api/v1/health                          → HealthResponse
POST /api/v1/damage/analyze?vlm_mode=...     → DamageAnalysisResponse (multipart image upload)
GET  /api/v1/damage/models                   → ModelsResponse
```

## Docker Services

- `backend`: CUDA 12.6.3, port 8000, healthcheck, GPU reserved
- `frontend`: Nginx 1.27, port 3000, depends on backend healthy
- `ollama`: (local.yml override) port 11435, GPU reserved
