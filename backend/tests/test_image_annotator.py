import numpy as np

from app.services.damage_detector import Detection
from app.services.image_annotator import ImageAnnotator


def test_annotate_draws_boxes():
    annotator = ImageAnnotator()
    image = np.zeros((500, 500, 3), dtype=np.uint8)

    detections = [
        Detection(class_name="dent", confidence=0.92, x1=100, y1=100, x2=200, y2=200),
        Detection(class_name="scratch", confidence=0.85, x1=300, y1=300, x2=400, y2=400),
    ]

    result = annotator.annotate(image, detections)

    assert result.shape == image.shape
    # The annotated image should not be all black anymore
    assert result.sum() > 0


def test_annotate_empty_detections():
    annotator = ImageAnnotator()
    image = np.zeros((500, 500, 3), dtype=np.uint8)

    result = annotator.annotate(image, [])

    assert result.shape == image.shape


def test_build_annotation_legend():
    annotator = ImageAnnotator()
    detections = [
        Detection(class_name="dent", confidence=0.92, x1=100, y1=100, x2=200, y2=200),
        Detection(class_name="crack", confidence=0.78, x1=300, y1=300, x2=400, y2=400),
    ]

    legend = annotator.build_annotation_legend(detections)

    assert "[1]" in legend
    assert "[2]" in legend
    assert "ABOLLADURA" in legend
    assert "GRIETA" in legend
    assert "92%" in legend


def test_build_legend_empty():
    annotator = ImageAnnotator()
    legend = annotator.build_annotation_legend([])
    assert "No se detectaron" in legend
