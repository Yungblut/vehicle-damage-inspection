from enum import Enum

from pydantic import BaseModel, Field


class DamageType(str, Enum):
    DENT = "abolladura"
    SCRATCH = "rayón"
    GLASS_SHATTER = "vidrio_roto"
    LAMP_BROKEN = "óptica_rota"
    TIRE_FLAT = "neumático_desinflado"
    CRACK = "grieta"
    PAINT_PEEL = "pintura_descascarada"
    PANEL_DEFORMED = "panel_deformado"
    BUMPER_DAMAGED = "parachoques_dañado"
    MIRROR_BROKEN = "espejo_roto"
    CORROSION = "corrosión"
    OTHER = "otro"


# Mapping from YOLO class names (english) to our DamageType
YOLO_CLASS_TO_DAMAGE_TYPE: dict[str, DamageType] = {
    "crack": DamageType.CRACK,
    "dent": DamageType.DENT,
    "glass_shatter": DamageType.GLASS_SHATTER,
    "lamp_broken": DamageType.LAMP_BROKEN,
    "scratch": DamageType.SCRATCH,
    "tire_flat": DamageType.TIRE_FLAT,
}


class VehicleZone(str, Enum):
    HOOD = "capó"
    ROOF = "techo"
    TRUNK = "baúl"
    FRONT_DOOR_LEFT = "puerta_del_izq"
    FRONT_DOOR_RIGHT = "puerta_del_der"
    REAR_DOOR_LEFT = "puerta_tras_izq"
    REAR_DOOR_RIGHT = "puerta_tras_der"
    FENDER_FRONT_LEFT = "guardabarros_del_izq"
    FENDER_FRONT_RIGHT = "guardabarros_del_der"
    FENDER_REAR_LEFT = "guardabarros_tras_izq"
    FENDER_REAR_RIGHT = "guardabarros_tras_der"
    FRONT_BUMPER = "parachoques_del"
    REAR_BUMPER = "parachoques_tras"
    WINDSHIELD = "parabrisa"
    REAR_WINDOW = "luneta"
    WINDOW_LEFT = "ventanilla_izq"
    WINDOW_RIGHT = "ventanilla_der"
    MIRROR_LEFT = "espejo_izq"
    MIRROR_RIGHT = "espejo_der"
    WHEEL = "llanta"
    TIRE = "neumático"
    ROCKER_PANEL = "zócalo"
    A_PILLAR = "pilar_a"
    B_PILLAR = "pilar_b"
    C_PILLAR = "pilar_c"
    OTHER = "otro"


class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float
    confidence: float


class VehicleInfo(BaseModel):
    vehicle_type: str = "no_determinable"
    main_color: str = "no_determinable"
    view_angle: str = "no_determinable"


class DamageRegion(BaseModel):
    damage_type: str
    vehicle_zone: str
    description: str
    severity: int = Field(ge=1, le=5, default=3)
    severity_label: str = ""
    bounding_box: BoundingBox
    approximate_size: str | None = None
    affects_structure: bool = False
    repair_recommendation: str = ""
    detected_by: str = "yolo"
    vlm_confidence: float | None = None


class DamageAnalysisResponse(BaseModel):
    success: bool
    vehicle: VehicleInfo
    damages: list[DamageRegion]
    additional_damages: list[str] = []
    summary: str
    urgency_level: str
    recommendation: str = ""
    total_damages: int
    vlm_mode: str
    processing_time_ms: float
    detection_time_ms: float
    description_time_ms: float
    image_dimensions: tuple[int, int]


class HealthResponse(BaseModel):
    status: str
    gpu_available: bool
    gpu_name: str | None = None
    models_loaded: bool
    vlm_mode: str


class ModelsResponse(BaseModel):
    vlm_modes: list[str]
    current_mode: str
    yolo_model: str
