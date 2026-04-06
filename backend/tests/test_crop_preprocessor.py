import numpy as np

from app.services.crop_preprocessor import CropPreprocessor
from app.services.damage_detector import Detection


def test_crop_single_region():
    preprocessor = CropPreprocessor(padding_pct=0.10)
    image = np.zeros((500, 500, 3), dtype=np.uint8)
    image[100:200, 100:200] = 255  # white square

    detections = [
        Detection(
            class_name="dent",
            confidence=0.9,
            x1=100,
            y1=100,
            x2=200,
            y2=200,
        ),
    ]

    crops = preprocessor.crop_regions(image, detections)

    assert len(crops) == 1
    assert crops[0].region_image.shape[0] > 0
    assert crops[0].region_image.shape[1] > 0
    assert crops[0].detection.class_name == "dent"


def test_crop_respects_boundaries():
    preprocessor = CropPreprocessor(padding_pct=0.10)
    image = np.zeros((100, 100, 3), dtype=np.uint8)

    detections = [
        Detection(
            class_name="scratch",
            confidence=0.8,
            x1=0,
            y1=0,
            x2=50,
            y2=50,
        ),
    ]

    crops = preprocessor.crop_regions(image, detections)

    assert len(crops) == 1
    # Should not exceed image boundaries
    assert crops[0].region_image.shape[0] <= 100
    assert crops[0].region_image.shape[1] <= 100


def test_crop_empty_detections():
    preprocessor = CropPreprocessor()
    image = np.zeros((500, 500, 3), dtype=np.uint8)

    crops = preprocessor.crop_regions(image, [])

    assert len(crops) == 0
