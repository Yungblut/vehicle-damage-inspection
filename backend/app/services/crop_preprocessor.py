from dataclasses import dataclass

import numpy as np

from app.config import settings
from app.services.damage_detector import Detection


@dataclass
class CropResult:
    region_image: np.ndarray
    detection: Detection


class CropPreprocessor:
    def __init__(self, padding_pct: float | None = None):
        self.padding_pct = padding_pct or settings.crop_padding_pct

    def crop_regions(
        self, image: np.ndarray, detections: list[Detection]
    ) -> list[CropResult]:
        h, w = image.shape[:2]
        crops: list[CropResult] = []

        for det in detections:
            box_w = det.x2 - det.x1
            box_h = det.y2 - det.y1
            pad_x = box_w * self.padding_pct
            pad_y = box_h * self.padding_pct

            x1 = max(0, int(det.x1 - pad_x))
            y1 = max(0, int(det.y1 - pad_y))
            x2 = min(w, int(det.x2 + pad_x))
            y2 = min(h, int(det.y2 + pad_y))

            region = image[y1:y2, x1:x2].copy()
            crops.append(CropResult(region_image=region, detection=det))

        return crops
