from app.services.damage_detector import Detection
from app.services.prompts.damage_prompt import SYSTEM_PROMPT, build_user_prompt


def test_system_prompt_has_severity_scale():
    assert "1-5" in SYSTEM_PROMPT or "1 =" in SYSTEM_PROMPT
    assert "cosmético menor" in SYSTEM_PROMPT
    assert "estructural" in SYSTEM_PROMPT


def test_system_prompt_has_vehicle_info():
    assert "vehiculo" in SYSTEM_PROMPT
    assert "tipo_estimado" in SYSTEM_PROMPT
    assert "color_principal" in SYSTEM_PROMPT


def test_system_prompt_has_additional_damages():
    assert "danos_adicionales_no_marcados" in SYSTEM_PROMPT


def test_system_prompt_has_detected_by():
    assert "detectado_por" in SYSTEM_PROMPT


def test_build_user_prompt_annotated():
    detections = [
        Detection(class_name="dent", confidence=0.92, x1=100, y1=200, x2=300, y2=400),
    ]

    prompt = build_user_prompt(detections, annotated=True)

    assert "1 zona(s)" in prompt
    assert "rectángulos numerados" in prompt
    assert "ABOLLADURA" in prompt
    assert "92%" in prompt


def test_build_user_prompt_not_annotated():
    detections = [
        Detection(class_name="dent", confidence=0.92, x1=100, y1=200, x2=300, y2=400),
    ]

    prompt = build_user_prompt(detections, annotated=False)

    assert "1 zona(s)" in prompt
    assert "coordenadas" in prompt.lower()
    assert "100" in prompt


def test_build_user_prompt_empty():
    prompt = build_user_prompt([])
    assert "No se detectaron" in prompt
