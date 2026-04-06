from dataclasses import dataclass

import numpy as np
import structlog
from ultralytics import YOLO

from app.config import settings

logger = structlog.get_logger()

# Normalize class names across different YOLO models
CLASS_NAME_MAP = {
    # ReverendBayes naming
    "shattered_glass": "glass_shatter",
    "broken_lamp": "lamp_broken",
    "flat_tire": "tire_flat",
    # harpreetsahota naming (spaces in class names)
    "glass shatter": "glass_shatter",
    "lamp broken": "lamp_broken",
    "tire flat": "tire_flat",
}


@dataclass
class Detection:
    class_name: str
    confidence: float
    x1: float
    y1: float
    x2: float
    y2: float
    mask: np.ndarray | None = None


def _compute_iou(a: Detection, b: Detection) -> float:
    """Compute Intersection over Union between two detections."""
    x1 = max(a.x1, b.x1)
    y1 = max(a.y1, b.y1)
    x2 = min(a.x2, b.x2)
    y2 = min(a.y2, b.y2)

    inter = max(0, x2 - x1) * max(0, y2 - y1)
    if inter == 0:
        return 0.0

    area_a = (a.x2 - a.x1) * (a.y2 - a.y1)
    area_b = (b.x2 - b.x1) * (b.y2 - b.y1)
    union = area_a + area_b - inter

    return inter / union if union > 0 else 0.0


def _run_model(
    model: YOLO, image: np.ndarray, imgsz: int | None = None
) -> list[Detection]:
    """Run a single YOLO model and extract detections."""
    kwargs: dict = {
        "conf": settings.yolo_confidence_threshold,
        "iou": settings.yolo_iou_threshold,
        "device": settings.yolo_device,
        "verbose": False,
    }
    if imgsz:
        kwargs["imgsz"] = imgsz

    results = model(image, **kwargs)
    detections: list[Detection] = []

    for result in results:
        boxes = result.boxes
        masks = result.masks

        if boxes is None:
            continue

        for i, box in enumerate(boxes):
            cls_id = int(box.cls[0])
            raw_name = result.names[cls_id]
            class_name = CLASS_NAME_MAP.get(raw_name, raw_name)
            confidence = float(box.conf[0])
            x1, y1, x2, y2 = box.xyxy[0].tolist()

            mask = None
            if masks is not None and i < len(masks):
                mask = masks[i].data.cpu().numpy().squeeze()

            detections.append(
                Detection(
                    class_name=class_name,
                    confidence=confidence,
                    x1=x1, y1=y1, x2=x2, y2=y2,
                    mask=mask,
                )
            )

    return detections


def _merge_detections(
    primary: list[Detection], secondary: list[Detection], iou_threshold: float = 0.5
) -> list[Detection]:
    """Merge detections from two models, removing duplicates by IoU.

    Primary detections (segmentation model) are preferred when overlapping
    because they have masks. Secondary detections that don't overlap with
    any primary detection are added as new finds.
    """
    merged = list(primary)
    used_primary = [False] * len(primary)

    for sec_det in secondary:
        best_iou = 0.0
        best_idx = -1

        for i, pri_det in enumerate(primary):
            iou = _compute_iou(sec_det, pri_det)
            if iou > best_iou:
                best_iou = iou
                best_idx = i

        if best_iou >= iou_threshold and best_idx >= 0:
            # Overlap: boost confidence to max of both, keep primary (has mask)
            pri = merged[best_idx]
            if sec_det.confidence > pri.confidence:
                merged[best_idx] = Detection(
                    class_name=pri.class_name,
                    confidence=sec_det.confidence,
                    x1=pri.x1, y1=pri.y1, x2=pri.x2, y2=pri.y2,
                    mask=pri.mask,
                )
            used_primary[best_idx] = True
        else:
            # No overlap: this is a new detection from secondary model
            merged.append(sec_det)

    return merged


class DamageDetector:
    def __init__(self):
        # Primary: harpreetsahota segmentation (1024px, masks)
        path_primary = settings.yolo_model_path
        logger.info("loading_yolo_primary", path=path_primary)
        self.model_primary = YOLO(path_primary)
        self.model_primary.to(f"cuda:{settings.yolo_device}")
        logger.info("yolo_primary_loaded", classes=self.model_primary.names)

        # Secondary: ReverendBayes detection (better recall)
        self.model_secondary = None
        if settings.yolo_ensemble:
            path_secondary = settings.yolo_model_path_secondary
            logger.info("loading_yolo_secondary", path=path_secondary)
            self.model_secondary = YOLO(path_secondary)
            self.model_secondary.to(f"cuda:{settings.yolo_device}")
            logger.info("yolo_secondary_loaded", classes=self.model_secondary.names)

    def detect(self, image: np.ndarray) -> list[Detection]:
        # Run primary at high resolution (1024px, segmentation)
        primary_dets = _run_model(
            self.model_primary, image, imgsz=settings.yolo_imgsz
        )
        logger.info("primary_detections", count=len(primary_dets))

        if not self.model_secondary:
            logger.info("detection_complete", count=len(primary_dets), mode="single")
            return primary_dets

        # Run secondary at default resolution (detection, better recall)
        secondary_dets = _run_model(self.model_secondary, image)
        logger.info("secondary_detections", count=len(secondary_dets))

        # Merge: union of both, deduplicate by IoU
        merged = _merge_detections(primary_dets, secondary_dets)
        logger.info(
            "detection_complete",
            count=len(merged),
            mode="ensemble",
            primary=len(primary_dets),
            secondary=len(secondary_dets),
        )
        return merged

    @property
    def class_names(self) -> dict[int, str]:
        return self.model_primary.names
