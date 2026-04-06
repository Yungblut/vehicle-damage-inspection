from app.models.schemas import (
    BoundingBox,
    DamageAnalysisResponse,
    DamageRegion,
    VehicleInfo,
)


def test_bounding_box():
    bb = BoundingBox(x1=10, y1=20, x2=100, y2=200, confidence=0.95)
    assert bb.x1 == 10
    assert bb.confidence == 0.95


def test_damage_region_severity_scale():
    region = DamageRegion(
        damage_type="abolladura",
        severity=3,
        severity_label="funcional leve",
        bounding_box=BoundingBox(x1=0, y1=0, x2=50, y2=50, confidence=0.88),
        vehicle_zone="puerta_del_izq",
        description="Abolladura en la puerta delantera izquierda",
        detected_by="ambos",
    )
    assert region.severity == 3
    assert region.detected_by == "ambos"
    assert region.affects_structure is False


def test_damage_region_severity_bounds():
    region = DamageRegion(
        damage_type="grieta",
        severity=5,
        bounding_box=BoundingBox(x1=0, y1=0, x2=50, y2=50, confidence=0.9),
        vehicle_zone="pilar_a",
        description="Grieta estructural",
        affects_structure=True,
    )
    assert region.severity == 5
    assert region.affects_structure is True


def test_damage_response_with_vehicle():
    response = DamageAnalysisResponse(
        success=True,
        vehicle=VehicleInfo(vehicle_type="sedan", main_color="blanco", view_angle="lateral_izq"),
        damages=[],
        summary="Sin danos",
        urgency_level="bajo",
        total_damages=0,
        vlm_mode="yolo_only",
        processing_time_ms=15.5,
        detection_time_ms=10.2,
        description_time_ms=0,
        image_dimensions=(1920, 1080),
    )
    assert response.success is True
    assert response.vehicle.vehicle_type == "sedan"
    assert response.additional_damages == []
