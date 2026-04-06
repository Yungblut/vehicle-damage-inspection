"""Visual prompting: draw YOLO detections on the image before sending to VLM.

This implements the "Option B+" architecture from ANALISIS.md.
Drawing bounding boxes directly on the image gives the VLM a dual-channel
attention signal (visual boxes + textual coordinates) that significantly
improves damage description accuracy.

Reference: NVIDIA VLM Prompt Engineering Guide (2025),
"Contrastive Region Guidance" (ECCV 2024).
"""

import cv2
import numpy as np

from app.services.damage_detector import Detection

# Distinct colors for each detection (BGR for OpenCV)
ANNOTATION_COLORS = [
    (0, 0, 255),    # Red
    (0, 165, 255),  # Orange
    (0, 255, 255),  # Yellow
    (0, 255, 0),    # Green
    (255, 255, 0),  # Cyan
    (255, 0, 0),    # Blue
    (255, 0, 255),  # Magenta
    (128, 0, 255),  # Purple
]

YOLO_CLASS_LABELS = {
    "crack": "GRIETA",
    "dent": "ABOLLADURA",
    "glass_shatter": "VIDRIO ROTO",
    "lamp_broken": "OPTICA ROTA",
    "scratch": "RAYON",
    "tire_flat": "NEUMATICO",
}


class ImageAnnotator:
    """Draws semi-transparent bounding boxes with numbered labels on the image."""

    def annotate(
        self, image: np.ndarray, detections: list[Detection]
    ) -> np.ndarray:
        annotated = image.copy()
        overlay = image.copy()

        for i, det in enumerate(detections):
            color = ANNOTATION_COLORS[i % len(ANNOTATION_COLORS)]
            x1, y1, x2, y2 = int(det.x1), int(det.y1), int(det.x2), int(det.y2)

            # Semi-transparent filled rectangle on overlay
            cv2.rectangle(overlay, (x1, y1), (x2, y2), color, -1)

            # Solid border on annotated
            cv2.rectangle(annotated, (x1, y1), (x2, y2), color, 3)

            # Label with number + class
            label_text = YOLO_CLASS_LABELS.get(det.class_name, det.class_name.upper())
            label = f"[{i + 1}] {label_text} {det.confidence:.0%}"

            font = cv2.FONT_HERSHEY_SIMPLEX
            font_scale = 0.6
            thickness = 2
            (tw, th), baseline = cv2.getTextSize(label, font, font_scale, thickness)

            # Label background
            label_y = max(y1 - 8, th + 8)
            cv2.rectangle(
                annotated,
                (x1, label_y - th - 8),
                (x1 + tw + 8, label_y + 4),
                color,
                -1,
            )

            # Label text (white on colored background)
            cv2.putText(
                annotated,
                label,
                (x1 + 4, label_y - 2),
                font,
                font_scale,
                (255, 255, 255),
                thickness,
            )

        # Blend: 85% annotated (solid borders+labels) + 15% overlay (transparent fill)
        result = cv2.addWeighted(annotated, 0.85, overlay, 0.15, 0)
        return result

    def build_annotation_legend(self, detections: list[Detection]) -> str:
        """Build a textual legend describing what each numbered annotation means."""
        if not detections:
            return "No se detectaron zonas de daño."

        lines = []
        for i, det in enumerate(detections, 1):
            label = YOLO_CLASS_LABELS.get(det.class_name, det.class_name)
            color_name = [
                "rojo", "naranja", "amarillo", "verde",
                "cyan", "azul", "magenta", "púrpura",
            ][(i - 1) % 8]
            lines.append(
                f"[{i}] {label} (en {color_name}) — "
                f"confianza: {det.confidence:.0%}"
            )

        return "\n".join(lines)
