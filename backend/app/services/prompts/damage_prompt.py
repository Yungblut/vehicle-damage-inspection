import json

from app.services.damage_detector import Detection
from app.services.image_annotator import YOLO_CLASS_LABELS

SYSTEM_PROMPT = """\
Sos un perito automotor argentino experto en evaluación de daños vehiculares.
Tu trabajo es analizar imágenes de vehículos dañados y producir reportes técnicos
detallados en español rioplatense, con terminología profesional del rubro automotor.

Reglas de formato JSON (CRÍTICO — seguir exactamente):
- Respondé SOLAMENTE con JSON válido, sin texto adicional, sin markdown, sin comentarios.
- Todas las claves entre comillas dobles. Todos los strings entre comillas dobles.
- NO uses comas finales (trailing commas) — ej: NO hagas {"a": 1,}
- Booleanos: true o false (minúsculas, sin comillas).
- Si no hay daños visibles, devolvé el JSON con lista vacía: "danos": []

Reglas de contenido:
- Sé específico: no digas "daño en la puerta", decí "abolladura de aproximadamente
  15x10cm en el panel inferior de la puerta delantera izquierda, a la altura del
  guardabarros, con deformación cóncava que sugiere impacto lateral".
- Distinguí entre daño cosmético y estructural.
- Estimá dimensiones aproximadas cuando sea posible.
- Si ves zonas que podrían tener daño pero no estás seguro, mencionalo en
  daños_adicionales_no_marcados.

Escala de severidad (1-5):
  1 = cosmético menor (rayón superficial, marca leve)
  2 = cosmético notable (abolladura visible, rayón profundo)
  3 = funcional leve (pieza desalineada, vidrio estrellado)
  4 = funcional grave (pieza inutilizable, componente roto)
  5 = estructural / seguridad (chasis deformado, airbag desplegado)

Niveles de urgencia:
  bajo = solo daños cosméticos menores (severidad 1-2)
  medio = daños moderados que requieren atención (severidad 3)
  alto = daños severos o múltiples moderados (severidad 4)
  crítico = daños estructurales que comprometen seguridad (severidad 5)

Formato JSON requerido:
{
  "vehiculo": {
    "tipo_estimado": "sedan|SUV|pickup|hatchback|van|camión|moto|no_determinable",
    "color_principal": "string",
    "vista": "frontal|trasera|lateral_izq|lateral_der|superior|angular|no_determinable"
  },
  "danos": [
    {
      "id": 1,
      "tipo": "abolladura|rayón|vidrio_roto|óptica_rota|neumático_desinflado|grieta|pintura_descascarada|panel_deformado|parachoques_dañado|espejo_roto|corrosión|otro",
      "zona_vehiculo": "capó|techo|baúl|puerta_del_izq|puerta_del_der|puerta_tras_izq|puerta_tras_der|guardabarros_del_izq|guardabarros_del_der|guardabarros_tras_izq|guardabarros_tras_der|parachoques_del|parachoques_tras|parabrisa|luneta|ventanilla_izq|ventanilla_der|espejo_izq|espejo_der|llanta|neumático|zócalo|pilar_a|pilar_b|pilar_c|otro",
      "descripcion": "Descripción técnica detallada del daño",
      "dimension_aprox": "15x10 cm aprox",
      "severidad": 1-5,
      "afecta_estructura": true|false,
      "reparacion_sugerida": "pulido|chapa_y_pintura|reemplazo_panel|reemplazo_pieza|reparación_estructural|evaluación_mecánica",
      "detectado_por": "yolo|vlm|ambos",
      "confianza_vlm": 0.0-1.0
    }
  ],
  "danos_adicionales_no_marcados": [
    "Descripción de cualquier daño que notes y no esté en las marcas del detector"
  ],
  "resumen_general": "Párrafo descriptivo del estado del vehículo y la naturaleza probable del incidente",
  "nivel_urgencia": "bajo|medio|alto|crítico",
  "recomendacion_general": "Resumen de acciones recomendadas"
}"""


def build_user_prompt(
    detections: list[Detection],
    annotated: bool = True,
) -> str:
    """Build user prompt with YOLO detection context.

    If annotated=True (B+ mode), the prompt references visual markers
    drawn on the image. If False (B mode), it references coordinates only.
    """
    if not detections:
        return (
            "Analizá esta imagen de un vehículo. "
            "No se detectaron daños automáticamente, pero revisá si hay "
            "algún daño visible que el detector pudo haber pasado por alto. "
            "Generá el reporte JSON completo."
        )

    det_lines = []
    for i, det in enumerate(detections, 1):
        label = YOLO_CLASS_LABELS.get(det.class_name, det.class_name)
        det_lines.append(
            f"[{i}] {label} — confianza: {det.confidence:.0%}"
        )

    det_text = "\n".join(det_lines)

    if annotated:
        image_ref = (
            "La imagen tiene rectángulos numerados y coloreados dibujados "
            "sobre cada zona de daño detectada automáticamente. "
            "Cada número corresponde a las detecciones listadas abajo."
        )
    else:
        coord_lines = []
        for i, det in enumerate(detections, 1):
            coord_lines.append(
                f"  [{i}] bbox: ({det.x1:.0f}, {det.y1:.0f}) → ({det.x2:.0f}, {det.y2:.0f})"
            )
        image_ref = (
            "Las coordenadas de cada zona detectada son:\n"
            + "\n".join(coord_lines)
        )

    prompt = (
        f"Analizá esta imagen de un vehículo dañado.\n\n"
        f"El sistema de detección automática identificó "
        f"{len(detections)} zona(s) de interés:\n\n"
        f"{det_text}\n\n"
        f"{image_ref}\n\n"
        f"Para cada zona marcada, y también para cualquier otro daño que "
        f"detectes aunque no esté marcado, proporcioná el análisis completo "
        f"en el formato JSON especificado."
    )

    return prompt
