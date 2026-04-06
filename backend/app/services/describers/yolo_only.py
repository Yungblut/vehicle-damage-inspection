from app.services.damage_detector import Detection
from app.services.describers.base import (
    DescriberResult,
    DescriberStrategy,
    RegionDescription,
    VehicleDescription,
)

SEVERITY_MAP = {
    "crack": 4,
    "dent": 2,
    "glass_shatter": 4,
    "lamp_broken": 3,
    "scratch": 1,
    "tire_flat": 3,
}

DAMAGE_TYPE_MAP = {
    "crack": "grieta",
    "dent": "abolladura",
    "glass_shatter": "vidrio_roto",
    "lamp_broken": "óptica_rota",
    "scratch": "rayón",
    "tire_flat": "neumático_desinflado",
}

DESCRIPTION_MAP = {
    "crack": "Grieta detectada en la carrocería del vehículo",
    "dent": "Abolladura detectada en el panel del vehículo",
    "glass_shatter": "Vidrio roto o estrellado detectado",
    "lamp_broken": "Óptica o faro dañado detectado",
    "scratch": "Rayón detectado en la superficie del vehículo",
    "tire_flat": "Neumático desinflado o dañado detectado",
}

STRUCTURE_MAP = {
    "crack": True,
    "dent": False,
    "glass_shatter": False,
    "lamp_broken": False,
    "scratch": False,
    "tire_flat": False,
}

REPAIR_MAP = {
    "crack": "reparación_estructural",
    "dent": "chapa_y_pintura",
    "glass_shatter": "reemplazo_pieza",
    "lamp_broken": "reemplazo_pieza",
    "scratch": "pulido",
    "tire_flat": "reemplazo_pieza",
}


class YoloOnlyDescriber(DescriberStrategy):
    async def describe(
        self,
        image_bytes: bytes,
        detections: list[Detection],
        annotated: bool = True,
    ) -> DescriberResult:
        descriptions: list[RegionDescription] = []

        for det in detections:
            cls = det.class_name
            descriptions.append(
                RegionDescription(
                    damage_type=DAMAGE_TYPE_MAP.get(cls, "otro"),
                    severity=SEVERITY_MAP.get(cls, 3),
                    vehicle_zone="otro",
                    description=DESCRIPTION_MAP.get(cls, f"Daño tipo '{cls}' detectado"),
                    approximate_size=None,
                    affects_structure=STRUCTURE_MAP.get(cls, False),
                    repair_recommendation=REPAIR_MAP.get(cls, "evaluación_mecánica"),
                    detected_by="yolo",
                )
            )

        max_sev = max((d.severity for d in descriptions), default=0)
        count = len(descriptions)

        if max_sev >= 4:
            urgency = "alto"
        elif max_sev >= 3:
            urgency = "medio"
        else:
            urgency = "bajo"

        summary = (
            f"Se detectaron {count} daño(s) en el vehículo mediante análisis YOLO. "
            "Para descripciones detalladas, utilice un modelo VLM (local u API)."
        )

        return DescriberResult(
            region_descriptions=descriptions,
            summary=summary,
            urgency_level=urgency,
            recommendation="Realizar inspección profesional para evaluación detallada.",
        )
