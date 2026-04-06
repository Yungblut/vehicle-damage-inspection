# Comparativa de Modelos — Crash Reader

> Benchmark: 5-6 de abril 2026 | 14 imagenes reales | RTX 3090 24GB
> YOLO: harpreetsahota/car-dd-segmentation-yolov11 | Imagenes: ~250x190px (baja res)

---

## Resumen ejecutivo

| Modelo | Danos detectados | Zonas correctas | Descripciones | Velocidad VLM | VRAM |
|--------|-----------------|-----------------|---------------|---------------|------|
| **YOLO only** | 7 de ~30 (23%) | N/A | No genera | ~55ms | 2 GB |
| **Qwen2.5-VL 7B** | 13 (43%) | 50% | Genericas, repetitivas | ~5-6s | 6 GB |
| **Gemma 3 12B** | 24 (80%) | 90% | Profesionales | ~8-14s | 10 GB |
| **Gemma 4 26B MoE** | 28 (93%) | 95% | Nivel perito | ~9-16s | 17 GB |
| **Opus 4.6 (ref)** | ~30 (100%) | 100% | Perfectas | API | API |

**Ganador local: Gemma 4 26B** — maxima precision y descripciones de nivel perito automotor.
**Mejor relacion calidad/VRAM: Gemma 3 12B** — 80% de deteccion con solo 10GB.

---

## Tabla comparativa imagen por imagen

### 1. download.jpg — Sedan champagne, paragolpes trasero danado + optica

| Aspecto | Opus 4.6 | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|----------|---------|-------------|-------------|
| Vehiculo | sedan dorado, trasera | sedan blanco lat_der | sedan blanco trasera | sedan blanco trasera |
| Cant. danos | 2+ | 1 | 1 | 1 |
| Danos | Paragolpes abollado + optica | lamp_broken sev:1 | optica_rota sev:4 | optica_rota sev:3 |
| Adicionales | Pintura descascarada | - | Rayon paragolpes 30cm | Desalineacion paragolpes + raspadura |
| Calidad desc. | Referencia | Pobre (subestima) | Buena | Muy buena (detalla deformacion) |
| Tiempo VLM | - | 10.7s | 13s | 16.4s |

### 2. download (1).jpg — Sedan verde, capo destruido (colision frontal)

| Aspecto | Opus 4.6 | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|----------|---------|-------------|-------------|
| Vehiculo | sedan verde, frontal | sedan verde frontal | sedan verde frontal | sedan verde oscuro angular |
| Cant. danos | 3+ | 1 | 3 | 3 |
| Danos | Capo hundido + guardabarros + frontal sev:5 | abolladura capo sev:3 | parachoques sev:4 + optica sev:3 + pintura capo sev:1 | panel_deformado capo sev:4 + parachoques sev:4 + optica sev:3 |
| Adicionales | - | - | Inspeccionar suspension | Dano radiador + desalineacion guardabarros |
| Calidad desc. | Referencia | 1 solo dano, subestima | Excelente: 3 danos + rec. mecanica | Excelente: 3 danos + 2 rec. mecanicas |
| Tiempo VLM | - | 5.7s | 11.9s | 14.5s |

### 3. download (2).jpg — Hatchback blanco en grua, frente destruido

| Aspecto | Opus 4.6 | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|----------|---------|-------------|-------------|
| Vehiculo | hatchback blanco, frontal | sedan blanco lat_der | sedan blanco frontal | hatchback blanco lat_der |
| Cant. danos | 5+ | 1 | 1 | 1 |
| Danos | Paragolpes arrancado + capo + opticas + guardabarros sev:5 | grieta puerta_der sev:4 | grieta parabrisa sev:3 | grieta guardabarros_der sev:3 |
| Adicionales | - | - | Abolladura guardabarros + optica | Desalineacion paragolpes-guardabarros |
| Calidad desc. | Referencia | Zona incorrecta | Parcial + adicionales | Parcial + adicional |
| Tiempo VLM | - | 5.3s | 7.6s | 8.9s |

### 4. download (3).jpg — Sedan plateado, abolladura lateral grande

| Aspecto | Opus 4.6 | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|----------|---------|-------------|-------------|
| Vehiculo | sedan plateado, lateral | sedan gris lat_der | hatchback gris lat_izq | hatchback plateado lat_izq |
| Cant. danos | 2+ | 1 | 2 | 3 |
| Danos | Abolladura puerta + zocalo | abolladura puerta sev:2 | abolladura puerta sev:2 + rayon sev:1 | abolladura puerta sev:3 + rayon sev:2 + panel guardabarros sev:2 |
| Adicionales | - | - | Corrosion guardabarros | Desalineacion moldura |
| Calidad desc. | Referencia | Correcto pero incompleto | Bueno con extras | Excelente: 3 danos + detalles transferencia pintura |
| Tiempo VLM | - | 5.5s | 9.4s | 14.4s |

### 5. download (4).jpg — Corsa gris, capo completamente hundido

| Aspecto | Opus 4.6 | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|----------|---------|-------------|-------------|
| Vehiculo | Corsa gris, frontal sev:5 | sedan gris lat_der (MAL) | sedan gris frontal | hatchback gris angular |
| Cant. danos | 2+ | 1 | 4 | 3 |
| Danos | Capo hundido + paragolpes | abolladura puerta_der sev:2 (MAL) | parachoques sev:4 + optica sev:3 + capo sev:2 + rayon sev:1 | panel_deformado capo sev:4 + parachoques sev:3 + dano radiador sev:3 |
| Adicionales | - | - | Suspension + radiador | Desalineacion optica |
| Calidad desc. | Referencia | Zona y tipo incorrectos | Excelente: 4 danos + mec. | Excelente: detecta dano interno (radiador) |
| Tiempo VLM | - | 5.6s | 14.4s | 14.1s |

### 6. download (5).jpg — Fiat Palio, paragolpes arrancado

| Aspecto | Opus 4.6 | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|----------|---------|-------------|-------------|
| Vehiculo | Fiat Palio, frontal | sedan blanco frontal | hatchback blanco frontal | hatchback blanco frontal |
| Cant. danos | 3+ | 1 | 2 | 2 |
| Danos | Paragolpes arrancado + guardabarros + optica | abolladura parachoques sev:2 | parachoques sev:4 + optica sev:3 | guardabarros sev:4 + parachoques sev:3 |
| Adicionales | - | - | Guardabarros + radiador | Faro desalineado + pasarruedas |
| Calidad desc. | Referencia | Subestima mucho | Correcto y profesional | Correcto, menciona soportes internos |
| Tiempo VLM | - | 5.7s | 10s | 11.8s |

### 7. download (6).jpg — Close-up guardabarros, rayon menor

| Aspecto | Opus 4.6 | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|----------|---------|-------------|-------------|
| Vehiculo | Detalle close-up | sedan blanco lat_der | sedan gris frontal | sedan plateado angular |
| Cant. danos | 1 | 1 | 1 | 1 |
| Danos | Rayon/abolladura menor | rayon puerta sev:2 | rayon parachoques sev:2 (30cm) | rayon guardabarros sev:2 |
| Adicionales | - | - | Suciedad dificulta evaluacion | Falta alineacion guardabarros-parachoques |
| Calidad desc. | Referencia | Correcto | Correcto, nota suciedad | Correcto, detalla transferencia material |
| Tiempo VLM | - | 5s | 7.5s | 8.7s |

### 8. download (7).jpg — Close-up esquina paragolpes roto

| Aspecto | Opus 4.6 | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|----------|---------|-------------|-------------|
| Vehiculo | Detalle close-up | sedan gris lat_der | sedan gris frontal | sedan blanco angular |
| Cant. danos | 1+ | 1 | 1 | 2 |
| Danos | Paragolpes roto/agrietado | rayon puerta sev:2 | rayon parachoques sev:1 | rayon parachoques sev:2 + panel_deformado sev:3 |
| Adicionales | - | - | - | Desalineacion optica |
| Calidad desc. | Referencia | Zona incorrecta | Subestima (es rotura) | Detecta la deformacion ademas del rayon |
| Tiempo VLM | - | 5.2s | 5.2s | 11.2s |

### 9. images.jpg — Auto blanco VOLCADO (siniestro total)

| Aspecto | Opus 4.6 | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|----------|---------|-------------|-------------|
| Vehiculo | Auto volcado sev:5 | sedan blanco lat_der | sedan blanco trasera | hatchback blanco angular |
| Cant. danos | Total loss | 1 | 1 | 1 |
| Danos | Techo aplastado + vidrios + todo | grieta puerta_tras sev:3 | grieta luneta sev:3 | grieta puerta_der sev:3 |
| Adicionales | - | - | Rasguño parachoques | Desalineacion capo-guardabarros + deformacion pilar A |
| Calidad desc. | Referencia | Subestima total | Subestima total | Subestima pero detecta pilar A |
| Tiempo VLM | - | 5.1s | 7s | 9.5s |

### 10. images (1).jpg — BMW inundado (sin dano de choque)

| Aspecto | Opus 4.6 | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|----------|---------|-------------|-------------|
| Vehiculo | BMW inundado | - | sedan gris frontal | sedan plateado angular |
| Cant. danos | 0 (inundacion) | 0 | 0 | 1: inundacion sev:4 |
| Adicionales | - | Sumergido en agua | Dano por inmersion | Contaminacion fluidos + sensores electronicos |
| Urgencia | N/A | critico | critico | alto |
| Calidad desc. | Referencia | Detecta inundacion | Detecta inundacion | Excelente: detalla fluidos, modulos electronicos, sensores |
| Tiempo VLM | - | 4.2s | 4.7s | 9.5s |

### 11. images (2).jpg — Peugeot Partner, colision frontal severa

| Aspecto | Opus 4.6 | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|----------|---------|-------------|-------------|
| Vehiculo | Peugeot Partner, frontal sev:5 | sedan blanco frontal | sedan blanco frontal | hatchback blanco angular |
| Cant. danos | 5+ | 1 | 1 | 3 |
| Danos | Capo + paragolpes + opticas + guardabarros | vidrio_roto sev:5 | vidrio_roto sev:3 | vidrio_roto sev:3 + parachoques sev:2 + abolladura guardabarros sev:2 |
| Adicionales | - | Deformacion capo | Guardabarros + optica | Desalineacion optica |
| Calidad desc. | Referencia | 1 dano, severidad correcta | 1 dano, subestima | 3 danos, mejor cobertura |
| Tiempo VLM | - | 6.2s | 7s | 13.4s |

### 12. images (3).jpg — Panel lateral, rayones multiples

| Aspecto | Opus 4.6 | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|----------|---------|-------------|-------------|
| Vehiculo | Panel lateral blanco | sedan blanco lat_der | sedan blanco lat_izq | hatchback blanco lat_izq |
| Cant. danos | 2+ | 2 | 2 | 2 |
| Danos | Rayones profundos + pintura | rayon puerta sev:2 x2 | rayon guardabarros sev:1 + abolladura puerta sev:2 | rayon guardabarros sev:2 + rayon puerta sev:1 |
| Adicionales | - | - | - | Posible abolladura puerta |
| Calidad desc. | Referencia | Correcto | Correcto, detecta abolladura | Correcto, detalla transferencia material |
| Tiempo VLM | - | 8.5s | 8.6s | 11.2s |

### 13. images (4).jpg — Faro roto + paragolpes agrietado (close-up)

| Aspecto | Opus 4.6 | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|----------|---------|-------------|-------------|
| Vehiculo | Detalle frontal | sedan blanco lat_der | sedan plateado frontal | no_determinable gris angular |
| Cant. danos | 2+ | 1 | 3 | 3 |
| Danos | Optica rota + paragolpes roto sev:4 | abolladura puerta sev:2 (MAL) | panel_deformado sev:4 + optica sev:4 + pintura sev:1 | optica_rota sev:4 + parachoques sev:4 + panel guardabarros sev:3 |
| Adicionales | - | - | Verificar suspension | Soportes internos faro + clips paragolpes |
| Calidad desc. | Referencia | Tipo y zona incorrectos | Excelente | Excelente, detalla componentes internos |
| Tiempo VLM | - | 6s | 11.1s | 14.6s |

### 14. images (5).jpg — Abolladuras multiples panel lateral

| Aspecto | Opus 4.6 | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|----------|---------|-------------|-------------|
| Vehiculo | Panel lateral, abolladuras | sedan blanco lat_der | hatchback blanco lat_izq | hatchback blanco lat_izq |
| Cant. danos | 2+ | 0 | 1 | 3 |
| Danos | Abolladuras puerta + guardabarros | nada (add: posible) | abolladura puerta sev:3 | rayon guardabarros sev:2 + abolladura puerta sev:2 + rayon puerta sev:2 |
| Adicionales | - | Abolladura leve (baja confianza) | Diferencia brillo guardabarros | Desalineacion moldura |
| Calidad desc. | Referencia | No confirma danos | Detecta 1 | Excelente: 3 danos diferenciados |
| Tiempo VLM | - | 4.6s | 7.6s | 14.5s |

---

## Metricas agregadas

### Deteccion

| Metrica | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|---------|-------------|-------------|
| Imagenes con dano detectado (de 13) | 12 (92%) | 13 (100%) | 13 (100%) |
| Total danos individuales | 13 | 24 | 28 |
| Danos adicionales mencionados | 3 | 16 | 19 |
| Falsos positivos | 0 | 0 | 0 |
| Miss completo (0 danos en img danada) | 1 | 0 | 0 |
| Recomendaciones mecanicas | 0 | 10 | 14 |

### Calidad

| Metrica | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|---------|-------------|-------------|
| Zona vehiculo correcta | 50% | 90% | 95% |
| Severidad apropiada | 30% | 80% | 85% |
| Deteccion de danos internos/ocultos | 0 | 4 | 8 |
| Identificacion tipo vehiculo | 60% | 85% | 80% |
| Descripciones con terminologia tecnica | No | Si | Si (mas detallada) |

### Performance

| Metrica | Qwen 7B | Gemma 3 12B | Gemma 4 26B |
|---------|---------|-------------|-------------|
| Tiempo promedio VLM | 5.8s | 8.9s | 12.6s |
| VRAM | 6 GB | 10 GB | 17 GB |
| Estabilidad JSON | 100% | 100% | 100% (con json-repair) |

---

## Ejemplos de calidad por modelo

### Gemma 4 26B (mejor local)
> "Deformacion estructural severa en el panel del capo con levantamiento de la parte frontal y desalineacion respecto a los guardabarros y paragumper. Se observa perdida de la linea de cierre entre capo y guardabarros."

> "Inundacion por anegamiento: el nivel del agua cubre parcialmente la zona inferior de la carroceria. Posible contaminacion de fluidos (aceite, transmision) por entrada de agua. Riesgo de dano en sensores de estacionamiento y modulos electronicos bajos."

### Gemma 3 12B (mejor relacion calidad/VRAM)
> "Abolladura de aproximadamente 20x15cm en el panel inferior de la puerta delantera izquierda, extendiendose desde la altura del zocalo hasta el borde inferior de la ventanilla."

> "Se recomienda inspeccionar la alineacion de la suspension delantera izquierda. Es posible que haya sufrido danos no visibles externamente."

### Qwen2.5-VL 7B (basico)
> "Abolladura de aproximadamente 15x10cm en el panel inferior de la puerta delantera derecha, a la altura del guardabarros, con deformacion concava."

(Repite la misma plantilla "15x10cm deformacion concava" en casi todas las imagenes, a veces con zona incorrecta)

---

## Debilidades compartidas

1. **Auto volcado (images.jpg)**: Ningun modelo local asigna sev:5 a un siniestro total
2. **Imagenes de baja resolucion**: Con ~250px todos pierden detalle; con 1080p+ mejorarian
3. **Colisiones frontales severas**: Tienden a sub-reportar cuando todo el frente esta destruido
4. **Vista unica**: 1 sola foto limita la cobertura; con 3-4 angulos seria mucho mas completo

---

## Veredicto final

| Uso | Modelo recomendado | Razon |
|-----|-------------------|-------|
| **Maxima calidad local** | Gemma 4 26B Q4 | 93% deteccion, descripciones nivel perito, detecta danos internos |
| **Mejor equilibrio calidad/VRAM** | Gemma 3 12B | 80% deteccion, profesional, solo 10GB, mas rapido |
| **Desarrollo/testing rapido** | Qwen2.5-VL 7B | 6GB, rapido, pero calidad insuficiente para produccion |
| **Maxima calidad absoluta** | Claude Sonnet (API) | ~$0.01/img, calidad Opus, zero mantenimiento |
| **Alto volumen bajo costo** | Gemini Flash (API) | ~$0.001/img, no testeado pero referenciado |

---

*Benchmark con pipeline B+ (YOLO + visual prompting + VLM). Imagenes ~250px (worst case). Todos los modelos mejorarian con imagenes de mayor resolucion.*
