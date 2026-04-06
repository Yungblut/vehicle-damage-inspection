# CRASH-READER — Investigación y Arquitectura

> Este documento fue creado por una investigación exhaustiva previa.
> Claude Code: sentite libre de seguir investigando, profundizando y cuestionando 
> cualquier decisión aquí planteada. Buscá siempre lo último y lo mejor.
> Si encontrás algo mejor que lo propuesto, actualizá este documento.

---

## 1. CONTEXTO

Este proyecto es un fork/evolución de `plate-reader` (github.com/Yungblut/plate-reader).
El plate-reader usa YOLOv11 + fast-plate-ocr para leer patentes vehiculares argentinas.

**Crash-reader** cambia el objetivo: analizar imágenes de autos chocados y generar
una descripción automática y detallada de los daños.

Stack base reutilizable: FastAPI + React 18 + TypeScript + Tailwind + Docker + NVIDIA CUDA.

---

## 2. OPCIONES DE ARQUITECTURA ANALIZADAS

### OPCIÓN A — Solo VLM, sin YOLO (zero-shot puro)

```
Imagen completa → VLM → Descripción de daños en JSON
```

**Cómo funciona:** Mandás la imagen tal cual al VLM (Claude Sonnet, Gemini, Qwen3-VL)
con un prompt pidiendo que identifique y describa todos los daños visibles.

**Pros:**
- Máxima simplicidad. Un solo modelo, un solo paso.
- El VLM tiene contexto completo de toda la imagen.
- Cero dependencia de modelos de detección pre-entrenados.
- Sin overhead de YOLO (menos VRAM, menos complejidad de deploy).

**Contras:**
- No tenés bounding boxes precisos para dibujar en la UI.
- El VLM puede pasar por alto daños sutiles sin que nadie le diga "mirá acá".
- Si pedís al VLM que devuelva coordenadas, los modelos API (Claude, GPT) no son
  confiables en grounding espacial. Los open-source como Qwen3-VL sí pueden.
- Más tokens si necesitás pedir detalle fino (tenés que describir todo en un solo pass).

**Veredicto:** Viable como MVP rápido. Limitado para producción.

---

### OPCIÓN B — YOLO detección + VLM con imagen completa + coordenadas en texto

```
Imagen → YOLO → bounding boxes + clases
           ↓
Imagen completa + "YOLO detectó: dent en [200,300,450,380], scratch en [100,500,300,520]"
           ↓
         VLM → Descripción detallada en JSON
```

**Cómo funciona:** YOLO corre primero y detecta/clasifica zonas dañadas con coordenadas.
La imagen completa (sin modificar) se manda al VLM junto con las detecciones como texto
en el prompt. El VLM usa esas coordenadas como guía de atención.

**Pros:**
- Una sola imagen = un solo costo de tokens de visión (~1,500 tokens).
- Las coordenadas van como texto, que es baratísimo.
- El VLM tiene el panorama completo del vehículo.
- YOLO provee los bounding boxes para pintar en la UI del frontend.
- Buena analogía con cómo trabaja un perito: visión general + focos de atención.

**Contras:**
- Los VLMs API (Claude, GPT) no siempre interpretan bien las coordenadas numéricas
  en texto. Saben que hay un daño "en alguna parte", pero no siempre correlacionan
  los números con la región visual exacta.
- Si YOLO no detecta un daño, el VLM probablemente tampoco lo va a mencionar
  (sesgo de confirmación hacia las detecciones de YOLO).

**Veredicto:** Muy buen balance. Recomendada como opción principal.

---

### OPCIÓN B+ — YOLO + VLM con imagen ANOTADA visualmente ⭐ RECOMENDADA

```
Imagen → YOLO → bounding boxes + clases
           ↓
Imagen con boxes DIBUJADOS encima (colores + labels) 
+ "YOLO detectó: [1] dent en puerta izq, [2] scratch en capó..."
           ↓
         VLM → Descripción detallada en JSON
```

**Cómo funciona:** Igual que B, pero antes de mandar la imagen al VLM, dibujás los
bounding boxes de YOLO directamente sobre la imagen con OpenCV/PIL. Cada box tiene
un color y un número/label. En el prompt referenciás: "La zona marcada con [1] en rojo
es una abolladura detectada. La zona [2] en amarillo es un rayón. Describí cada una."

**Fundamento técnico:** Esta técnica se llama "visual prompting" y está documentada
en papers y guías de NVIDIA, Towards Data Science, y Hugging Face:
- Los VLMs entienden anotaciones visuales superpuestas en la imagen.
- Es como señalar con el dedo: "mirá ACÁ".
- Paper de referencia: "Contrastive Region Guidance" (ECCV 2024) demostró que
  agregar marcadores visuales mejora el grounding de VLMs significativamente.
- Blog NVIDIA "VLM Prompt Engineering Guide" (2025) recomienda esta técnica.
- Artículo TDS "Prompting VLMs" (2025) muestra pipeline: detector → dibujar
  boxes → pasar imagen anotada al VLM para mejor captioning.

**Pros:**
- Combina guía visual (el VLM VE los boxes) + guía textual (coordenadas en prompt).
- Doble canal de atención: el modelo no puede ignorar un rectángulo rojo brillante.
- Misma cantidad de tokens que B (una sola imagen).
- YOLO provee boxes para el frontend (se dibujan los mismos).
- Es la técnica que usan pipelines de producción documentados.

**Contras:**
- Los boxes dibujados pueden tapar detalles pequeños (mitigar con boxes semi-transparentes).
- Requiere un paso extra de pre-procesamiento (dibujar sobre la imagen), pero es trivial
  con OpenCV: ~5 líneas de código, ~1ms de ejecución.
- Si YOLO falla en detectar algo, el VLM podría no mencionarlo (mismo problema que B).

**Mitigación del sesgo YOLO:** Agregar al prompt: "Además de las zonas marcadas,
¿hay algún otro daño visible en la imagen que no esté señalado?"

**Veredicto:** ⭐ La mejor opción. Combina lo mejor de todo con overhead mínimo.

---

### OPCIÓN C — YOLO + VLM con imagen completa + crops individuales

```
Imagen → YOLO → bounding boxes + clases
           ↓
Imagen completa + crop_1 + crop_2 + crop_3 + ...
           ↓
         VLM → Descripción detallada en JSON
```

**Cómo funciona:** Mandás la imagen completa Y además un crop de cada zona dañada
como imágenes separadas en la misma request.

**Pros:**
- El VLM tiene zoom de cada daño + contexto general.
- Máximo detalle teórico para daños sutiles (rayones finos, micro-grietas).

**Contras:**
- Cada imagen extra son ~1,500 tokens más. Con 5 daños = ~9,000 tokens solo de imágenes.
- Costo 3-6x mayor que B o B+.
- Latencia significativamente mayor.
- El VLM puede generar descripciones inconsistentes entre el análisis global y los crops.
- Complejidad de código mayor (armar crops con padding, manejar múltiples imágenes).

**Veredicto:** Overkill para la mayoría de casos. Reservar solo si B+ no da suficiente
detalle en daños muy sutiles. Considerar como modo "peritaje detallado" opcional.

---

### OPCIÓN D — Solo VLM con visual grounding nativo (sin YOLO)

```
Imagen completa → VLM (Qwen3-VL) → Descripción + bounding boxes generados por el VLM
```

**Cómo funciona:** Algunos VLMs como Qwen3-VL, Qwen2.5-VL y PaliGemma pueden
devolver bounding boxes como parte de su output. Le pedís al modelo que detecte
Y describa, todo en un solo paso.

**Pros:**
- Un solo modelo hace todo: detecta, localiza, y describe.
- Máxima simplicidad de deploy.
- Sin dependencia de YOLO ni datasets de daño pre-anotados.
- Qwen3-VL soporta grounding nativo con coordenadas en el output.

**Contras:**
- Solo funciona con modelos que soportan grounding (Qwen-VL, PaliGemma). 
  Claude y GPT NO soportan grounding confiable.
- Los bounding boxes del VLM son menos precisos que YOLO (~5-15% menos mAP).
- Es más lento que YOLO para la detección (segundos vs milisegundos).
- Solo funciona en modo LOCAL (no podés hacer esto con la API de Claude).

**Veredicto:** Interesante para modo 100% local con Qwen3-VL. No viable con APIs.

---

### OPCIÓN E — Two-pass VLM (cadena de prompts)

```
Imagen completa → VLM pass 1: "¿Qué daños ves?" → Lista de daños
           ↓
Imagen completa → VLM pass 2: "Describí en detalle cada daño de esta lista: ..."
           ↓
         JSON final con descripciones detalladas
```

**Cómo funciona:** Primer pass pide identificación general (qué hay y dónde).
Segundo pass pide análisis profundo de cada daño encontrado.

**Pros:**
- Chain-of-thought visual: el modelo razona en dos etapas.
- El segundo pass es más preciso porque ya tiene contexto del primero.
- No necesita YOLO.

**Contras:**
- Doble costo de tokens (la imagen se manda dos veces).
- Doble latencia.
- Puede ser inconsistente entre passes.

**Veredicto:** Técnica válida pero redundante si ya tenés YOLO. Más útil si NO usás YOLO.

---

## 3. DECISIÓN FINAL: OPCIÓN B+ (con fallback a B)

**Implementar B+ como default**, con opción de degradar a B si el dibujo de boxes
sobre la imagen causa problemas (ej: imágenes muy pequeñas donde los boxes tapan todo).

Variable de configuración: `CRASH_ANNOTATE_IMAGE=true|false`

### Pipeline definitivo:

```
1. Usuario sube imagen
2. YOLO11-seg detecta daños → boxes, masks, clases, confianzas
3. Si CRASH_ANNOTATE_IMAGE=true:
     Dibujar boxes semi-transparentes + labels numerados sobre copia de la imagen
4. Mandar al VLM:
     - Imagen (anotada o no según config)
     - Prompt con detecciones de YOLO como contexto
5. VLM devuelve JSON estructurado con descripción de cada daño
6. Backend combina: detecciones YOLO + descripción VLM
7. Frontend muestra: imagen con overlay + reporte detallado
```

---

## 4. MODELOS RECOMENDADOS

### Detección (YOLO):
- **Modelo:** `harpreetsahota/car-dd-segmentation-yolov11` (HuggingFace)
- **Clases:** crack, dent, glass shatter, lamp broken, scratch, tire flat
- **Alternativa:** `ReverendBayes/YOLO11m-Car-Damage-Detector` (GitHub)
- **Fine-tuning futuro:** datasets de Roboflow + CarDD/VehiDE (13,945 imágenes, 8 categorías)

### Descripción VLM — Modo LOCAL:
- **Modelo:** Qwen3-VL 8B (via Ollama: `ollama run qwen3-vl:8b`)
- **VRAM:** ~10 GB en Q4_K_M (cabe junto con YOLO en RTX 3090 de 24GB)
- **Alternativas:** Gemma 4 12B, Qwen 3.5 (cuando funcione en Ollama)

### Descripción VLM — Modo API (de pago):
- **Económico:** Gemini 3 Flash — $0.50/$3.00 por 1M tokens (~$0.001/imagen)
- **Calidad:** Claude Sonnet 4.6 — $3/$15 por 1M tokens (~$0.01/imagen)
  - El usuario tiene $100 en créditos API de Anthropic (~6,000-20,000 imágenes)
  - API Key se genera en console.anthropic.com (separado del plan Max)
- **Premium:** Gemini 3.1 Pro — $2/$12 por 1M tokens

---

## 5. PROMPT PARA EL VLM

### System prompt:

```
Sos un perito automotor argentino experto en evaluación de daños vehiculares.
Tu trabajo es analizar imágenes de vehículos dañados y producir reportes técnicos
detallados en español rioplatense, con terminología profesional del rubro automotor.

Reglas:
- Respondé SOLAMENTE con el JSON especificado, sin texto adicional.
- Si no hay daños visibles, devolvé el JSON con lista vacía.
- Sé específico: no digas "daño en la puerta", decí "abolladura de aproximadamente
  15x10cm en el panel inferior de la puerta delantera izquierda, a la altura del
  guardabarros, con deformación cóncava que sugiere impacto lateral".
- Distinguí entre daño cosmético y estructural.
- Estimá dimensiones aproximadas cuando sea posible.
- Si ves zonas que podrían tener daño pero no estás seguro, mencionalo con
  confianza baja.
```

### User prompt (con detecciones YOLO):

```
Analizá esta imagen de un vehículo dañado.

El sistema de detección automática identificó las siguientes zonas de interés
(marcadas en la imagen con rectángulos numerados de colores):

{yolo_detections_formatted}

Ejemplo de formato de detecciones:
[1] DENT (abolladura) — confianza: 92% — zona: cuadrante inferior izquierdo
[2] SCRATCH (rayón) — confianza: 87% — zona: cuadrante central
[3] GLASS_SHATTER (vidrio roto) — confianza: 95% — zona: cuadrante superior derecho

Para cada zona marcada, y también para cualquier otro daño que detectes
aunque no esté marcado, proporcioná el siguiente análisis en formato JSON:

{
  "vehiculo": {
    "tipo_estimado": "sedan|SUV|pickup|hatchback|van|camión|moto|no_determinable",
    "color_principal": "string",
    "vista": "frontal|trasera|lateral_izq|lateral_der|superior|angular"
  },
  "daños": [
    {
      "id": 1,
      "tipo": "abolladura|rayón|vidrio_roto|óptica_rota|neumático_desinflado|grieta|pintura_descascarada|panel_deformado|parachoques_dañado|espejo_roto|corrosión|otro",
      "zona_vehiculo": "capó|techo|baúl|puerta_del_izq|puerta_del_der|puerta_tras_izq|puerta_tras_der|guardabarros_del_izq|guardabarros_del_der|guardabarros_tras_izq|guardabarros_tras_der|parachoques_del|parachoques_tras|parabrisa|luneta|ventanilla_izq|ventanilla_der|espejo_izq|espejo_der|llanta|neumático|zócalo|pilar_a|pilar_b|pilar_c|otro",
      "descripcion": "Descripción técnica detallada del daño, incluyendo forma, extensión, profundidad aparente, y cualquier observación relevante",
      "dimension_aprox": "15x10 cm aprox",
      "severidad": 1-5,
      "severidad_descripcion": "1=cosmético menor, 2=cosmético notable, 3=funcional leve, 4=funcional grave, 5=estructural/seguridad",
      "afecta_estructura": true|false,
      "reparacion_sugerida": "pulido|chapa_y_pintura|reemplazo_panel|reemplazo_pieza|reparación_estructural|evaluación_mecánica",
      "detectado_por": "yolo|vlm|ambos",
      "confianza_vlm": 0.0-1.0
    }
  ],
  "daños_adicionales_no_marcados": [
    "Descripción de cualquier daño que notes y no esté en las marcas del detector"
  ],
  "resumen_general": "Párrafo descriptivo general del estado del vehículo y la naturaleza del incidente probable (colisión frontal, lateral, alcance trasero, etc.)",
  "nivel_urgencia": "bajo|medio|alto|crítico",
  "recomendacion_general": "Resumen de acciones recomendadas"
}
```

---

## 6. ESTRUCTURA DEL PROYECTO

```
crash-reader/
├── docker-compose.yml
├── Makefile
├── .env.example
├── CLAUDE.md                        # ← ESTE ARCHIVO
│
├── backend/
│   ├── Dockerfile                   # NVIDIA CUDA 12.6 + Python 3.11
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py                  # FastAPI factory + lifespan
│   │   ├── config.py                # Config (prefijo CRASH_)
│   │   ├── state.py                 # Estado global de modelos
│   │   ├── api/v1/
│   │   │   ├── damage.py            # POST /detect, GET /models
│   │   │   └── health.py            # GET /health
│   │   ├── services/
│   │   │   ├── damage_detector.py   # YOLOv11-seg (GPU)
│   │   │   ├── image_annotator.py   # Dibujar boxes sobre imagen (OpenCV)
│   │   │   ├── damage_describer.py  # VLM dispatcher (local/claude/gemini)
│   │   │   ├── vlm_local.py         # Qwen3-VL via Ollama
│   │   │   ├── vlm_claude.py        # Claude Sonnet via API
│   │   │   ├── vlm_gemini.py        # Gemini Flash via API
│   │   │   └── pipeline.py          # Orquestador: YOLO → annotate → VLM
│   │   ├── models/schemas.py        # Pydantic schemas
│   │   └── core/
│   │       ├── exceptions.py
│   │       ├── logging.py
│   │       └── validation.py
│   └── scripts/
│       ├── download_model.py        # Descarga YOLO de HuggingFace
│       └── healthcheck.py
│
├── frontend/
│   ├── Dockerfile                   # Node 20 build + Nginx serve
│   ├── nginx.conf
│   └── src/
│       ├── App.tsx
│       └── components/
│           ├── ImageUploader.tsx     # Drag-and-drop
│           ├── DamageOverlay.tsx     # Imagen + bounding boxes interactivos
│           ├── DamageReport.tsx      # Reporte detallado por daño
│           ├── SeverityBadge.tsx     # Badge de severidad (1-5, colores)
│           ├── VehicleDiagram.tsx    # Diagrama esquemático del vehículo (opcional)
│           └── ProviderSelector.tsx  # Selector: Local / Claude / Gemini
│
├── models/                          # Git-ignored, volumen Docker
│   └── yolo_car_damage.pt           # YOLOv11-seg fine-tuned
│
└── imagenes-test/                   # Git-ignored
```

---

## 7. VARIABLES DE ENTORNO

```env
# General
CRASH_DEBUG=false

# YOLO
CRASH_YOLO_MODEL_PATH=/app/models/yolo_car_damage.pt
CRASH_YOLO_CONFIDENCE_THRESHOLD=0.25
CRASH_YOLO_DEVICE=0

# VLM
CRASH_VLM_PROVIDER=claude            # local | claude | gemini
CRASH_ANNOTATE_IMAGE=true            # Opción B+ (dibujar boxes en imagen)
CRASH_VLM_LANGUAGE=es                # Idioma del reporte

# API Keys (solo si usás API)
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_API_KEY=...

# Ollama (solo si usás local)
CRASH_OLLAMA_HOST=http://ollama:11434
CRASH_OLLAMA_MODEL=qwen3-vl:8b

# Límites
CRASH_MAX_IMAGE_SIZE_MB=10
```

---

## 8. REFERENCIAS Y FUENTES DE LA INVESTIGACIÓN

### Modelos YOLO pre-entrenados para daños:
- https://huggingface.co/harpreetsahota/car-dd-segmentation-yolov11
- https://github.com/ReverendBayes/YOLO11m-Car-Damage-Detector

### Datasets:
- CarDD/VehiDE: 13,945 imágenes, 8 categorías (paper: doi.org/10.1080/24751839.2024.2367387)
- Roboflow: universe.roboflow.com (buscar "car damage")
- HuggingFace: SaiVaibhavS/comprehensive-car-damage

### VLMs open-source:
- Qwen3-VL: https://github.com/QwenLM/Qwen3-VL
- Gemma 4: https://ai.google.dev/gemma
- Guía de modelos locales: https://insiderllm.com/guides/vision-models-locally/

### Técnicas de visual prompting:
- NVIDIA VLM Prompt Engineering Guide (2025): developer.nvidia.com/blog/vision-language-model-prompt-engineering-guide
- "Prompting VLMs" (TDS, 2025): towardsdatascience.com/prompting-with-vision-language-models-bdabe00452b7
- "Contrastive Region Guidance" (ECCV 2024): arxiv.org/abs/2403.02325
- Object Detection with VLMs ft. Qwen2.5-VL: learnopencv.com/object-detection-with-vlms-ft-qwen2-5-vl

### Soluciones comerciales de referencia:
- Monk AI: monk.ai (SDK open-source: github.com/monkvision/monkjs)
- Inspektlabs: inspektlabs.com
- Tchek: tchek.ai
- Ravin.AI: ravin.ai

### Precios API (verificados febrero-abril 2026):
- Claude Sonnet 4.6: $3/$15 por 1M tokens
- Gemini 3 Flash: $0.50/$3.00 por 1M tokens
- Gemini 3.1 Pro: $2/$12 por 1M tokens
- GPT-5.2: $1.75/$14 por 1M tokens

---

## 9. NOTAS PARA CLAUDE CODE

Claude Code: este archivo es tu base de conocimiento para el proyecto. Antes de
implementar, te sugiero:

1. **Verificar que los modelos HuggingFace siguen disponibles** (pueden cambiar de URL).
2. **Investigar si Qwen3-VL ya tiene soporte estable en Ollama** (en marzo 2026 estaba
   disponible como `qwen3-vl:8b` pero verificá la última versión).
3. **Investigar si Gemma 4 tiene soporte VLM en Ollama/llama.cpp** (recién lanzado
   abril 2026, puede que el soporte sea experimental).
4. **Evaluar si Qwen 3.5 ya funciona para visión en Ollama** (en marzo 2026 NO
   funcionaba, solo texto).
5. **Considerar agregar soporte para Grok** (xAI, $0.20/$0.50 por 1M tokens,
   extremadamente barato, verificar si tiene visión).
6. **Testear la opción B+ vs B** con imágenes reales para validar que los boxes
   dibujados realmente mejoran la descripción.
7. **Buscar si hay modelos YOLO más nuevos o mejores** para daños vehiculares
   que los que encontramos (la comunidad se mueve rápido).

Sentite libre de crear archivos adicionales de documentación, benchmarks, o
notas de investigación en la carpeta del proyecto.
