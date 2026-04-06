import pytest

from app.services.damage_detector import Detection
from app.services.describers.yolo_only import YoloOnlyDescriber


@pytest.mark.asyncio
async def test_yolo_only_describer_basic():
    describer = YoloOnlyDescriber()
    detections = [
        Detection(class_name="dent", confidence=0.92, x1=100, y1=100, x2=200, y2=200),
        Detection(class_name="scratch", confidence=0.85, x1=300, y1=300, x2=400, y2=400),
    ]

    result = await describer.describe(b"fake_image", detections)

    assert len(result.region_descriptions) == 2
    assert result.region_descriptions[0].damage_type == "abolladura"
    assert result.region_descriptions[0].severity == 2
    assert result.region_descriptions[1].damage_type == "rayón"
    assert result.region_descriptions[1].severity == 1
    assert result.urgency_level == "bajo"


@pytest.mark.asyncio
async def test_yolo_only_describer_severe():
    describer = YoloOnlyDescriber()
    detections = [
        Detection(class_name="glass_shatter", confidence=0.95, x1=50, y1=50, x2=150, y2=150),
    ]

    result = await describer.describe(b"fake_image", detections)

    assert len(result.region_descriptions) == 1
    assert result.region_descriptions[0].severity == 4
    assert result.urgency_level == "alto"


@pytest.mark.asyncio
async def test_yolo_only_describer_empty():
    describer = YoloOnlyDescriber()
    result = await describer.describe(b"fake_image", [])

    assert len(result.region_descriptions) == 0
    assert result.urgency_level == "bajo"
