from abc import ABC, abstractmethod
from dataclasses import dataclass, field

from app.services.damage_detector import Detection


@dataclass
class RegionDescription:
    damage_type: str
    severity: int  # 1-5 scale
    vehicle_zone: str
    description: str
    approximate_size: str | None
    affects_structure: bool
    repair_recommendation: str
    detected_by: str = "yolo"
    vlm_confidence: float | None = None


@dataclass
class VehicleDescription:
    vehicle_type: str = "no_determinable"
    main_color: str = "no_determinable"
    view_angle: str = "no_determinable"


@dataclass
class DescriberResult:
    region_descriptions: list[RegionDescription]
    vehicle: VehicleDescription = field(default_factory=VehicleDescription)
    additional_damages: list[str] = field(default_factory=list)
    summary: str = ""
    urgency_level: str = "medio"
    recommendation: str = ""


class DescriberStrategy(ABC):
    @abstractmethod
    async def describe(
        self,
        image_bytes: bytes,
        detections: list[Detection],
        annotated: bool = True,
    ) -> DescriberResult:
        """Describe damage in the image.

        Args:
            image_bytes: The image to analyze (annotated with boxes if B+ mode).
            detections: YOLO detection results for prompt context.
            annotated: Whether the image has visual annotations drawn on it.
        """
        ...
