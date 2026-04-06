import time

import numpy as np
import structlog

from app.config import settings
from app.core.exceptions import DetectionError, DescriptionError
from app.core.image_utils import encode_image_to_bytes
from app.models.schemas import (
    BoundingBox,
    DamageAnalysisResponse,
    DamageRegion,
    VehicleInfo,
)
from app.services.damage_detector import DamageDetector
from app.services.describers.base import DescriberStrategy
from app.services.image_annotator import ImageAnnotator

logger = structlog.get_logger()


SEVERITY_LABELS = {
    1: "cosmético menor",
    2: "cosmético notable",
    3: "funcional leve",
    4: "funcional grave",
    5: "estructural/seguridad",
}


class DamageInspectionPipeline:
    def __init__(
        self,
        detector: DamageDetector,
        annotator: ImageAnnotator,
        describer: DescriberStrategy,
        vlm_mode: str,
    ):
        self.detector = detector
        self.annotator = annotator
        self.describer = describer
        self.vlm_mode = vlm_mode

    async def process(
        self,
        image: np.ndarray,
        describer_override: DescriberStrategy | None = None,
        vlm_mode_override: str | None = None,
    ) -> DamageAnalysisResponse:
        active_describer = describer_override or self.describer
        active_vlm_mode = vlm_mode_override or self.vlm_mode

        total_start = time.perf_counter()
        h, w = image.shape[:2]

        # Stage 1: YOLO Detection
        det_start = time.perf_counter()
        try:
            detections = self.detector.detect(image)
        except Exception as e:
            logger.error("detection_failed", error=str(e))
            raise DetectionError(f"Error en detección: {e}")
        det_time = (time.perf_counter() - det_start) * 1000

        # No damages found — still send to VLM to catch what YOLO missed
        if not detections and active_vlm_mode == "yolo_only":
            total_time = (time.perf_counter() - total_start) * 1000
            return DamageAnalysisResponse(
                success=True,
                vehicle=VehicleInfo(),
                damages=[],
                summary="No se detectaron daños visibles en el vehículo.",
                urgency_level="bajo",
                total_damages=0,
                vlm_mode=active_vlm_mode,
                processing_time_ms=round(total_time, 2),
                detection_time_ms=round(det_time, 2),
                description_time_ms=0,
                image_dimensions=(w, h),
            )

        # Stage 2: Annotate image (B+ visual prompting)
        annotated = settings.annotate_image and len(detections) > 0
        if annotated:
            vlm_image = self.annotator.annotate(image, detections)
        else:
            vlm_image = image

        vlm_image_bytes = encode_image_to_bytes(vlm_image)

        # Stage 3: VLM Description
        desc_start = time.perf_counter()
        try:
            describer_result = await active_describer.describe(
                vlm_image_bytes, detections, annotated=annotated,
            )
        except Exception as e:
            logger.error("description_failed", error=str(e))
            raise DescriptionError(f"Error en descripción: {e}")
        desc_time = (time.perf_counter() - desc_start) * 1000

        # Build response: merge YOLO bboxes with VLM descriptions
        damages: list[DamageRegion] = []

        # Damages from VLM descriptions (may include YOLO-detected + VLM-only)
        for i, desc in enumerate(describer_result.region_descriptions):
            severity = max(1, min(5, desc.severity))

            # Match with YOLO detection if available (by index)
            if i < len(detections):
                det = detections[i]
                bbox = BoundingBox(
                    x1=det.x1, y1=det.y1, x2=det.x2, y2=det.y2,
                    confidence=det.confidence,
                )
                detected_by = desc.detected_by if desc.detected_by != "yolo" else "ambos"
            else:
                # VLM-only detection (no YOLO bbox)
                bbox = BoundingBox(x1=0, y1=0, x2=0, y2=0, confidence=0)
                detected_by = "vlm"

            damages.append(
                DamageRegion(
                    damage_type=desc.damage_type,
                    vehicle_zone=desc.vehicle_zone,
                    description=desc.description,
                    severity=severity,
                    severity_label=SEVERITY_LABELS.get(severity, ""),
                    bounding_box=bbox,
                    approximate_size=desc.approximate_size,
                    affects_structure=desc.affects_structure,
                    repair_recommendation=desc.repair_recommendation,
                    detected_by=detected_by,
                    vlm_confidence=desc.vlm_confidence,
                )
            )

        # If VLM returned fewer descriptions than YOLO detections, fill gaps
        for i in range(len(describer_result.region_descriptions), len(detections)):
            det = detections[i]
            damages.append(
                DamageRegion(
                    damage_type=det.class_name,
                    vehicle_zone="otro",
                    description=f"Daño tipo '{det.class_name}' detectado por YOLO",
                    severity=3,
                    severity_label=SEVERITY_LABELS[3],
                    bounding_box=BoundingBox(
                        x1=det.x1, y1=det.y1, x2=det.x2, y2=det.y2,
                        confidence=det.confidence,
                    ),
                    detected_by="yolo",
                )
            )

        vehicle = VehicleInfo(
            vehicle_type=describer_result.vehicle.vehicle_type,
            main_color=describer_result.vehicle.main_color,
            view_angle=describer_result.vehicle.view_angle,
        )

        total_time = (time.perf_counter() - total_start) * 1000

        return DamageAnalysisResponse(
            success=True,
            vehicle=vehicle,
            damages=damages,
            additional_damages=describer_result.additional_damages,
            summary=describer_result.summary,
            urgency_level=describer_result.urgency_level,
            recommendation=describer_result.recommendation,
            total_damages=len(damages),
            vlm_mode=active_vlm_mode,
            processing_time_ms=round(total_time, 2),
            detection_time_ms=round(det_time, 2),
            description_time_ms=round(desc_time, 2),
            image_dimensions=(w, h),
        )
