import base64
import json
import re

import httpx
import structlog
from json_repair import repair_json

from app.config import settings
from app.services.damage_detector import Detection
from app.services.describers.base import (
    DescriberResult,
    DescriberStrategy,
    RegionDescription,
    VehicleDescription,
)
from app.services.prompts.damage_prompt import SYSTEM_PROMPT, build_user_prompt

logger = structlog.get_logger()


class OllamaDescriber(DescriberStrategy):
    def __init__(self, model: str | None = None):
        self.base_url = settings.ollama_base_url
        self.model = model or settings.ollama_model
        self.timeout = settings.ollama_timeout

    async def describe(
        self,
        image_bytes: bytes,
        detections: list[Detection],
        annotated: bool = True,
    ) -> DescriberResult:
        user_prompt = build_user_prompt(detections, annotated=annotated)
        image_b64 = base64.b64encode(image_bytes).decode("utf-8")

        payload = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt, "images": [image_b64]},
            ],
            "format": "json",
            "stream": False,
            "options": {
                "temperature": 0.3,
                "num_predict": 8192,
            },
        }

        logger.info("ollama_request", model=self.model, detections=len(detections))

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            resp = await client.post(f"{self.base_url}/api/chat", json=payload)
            resp.raise_for_status()

        content = resp.json().get("message", {}).get("content", "{}")
        logger.info("ollama_response_received", length=len(content))

        return _parse_vlm_response(content, detections)

    def _fallback_result(self, detections: list[Detection]) -> DescriberResult:
        return _build_fallback(detections, "Ollama")


def _clean_json_content(content: str) -> str:
    """Strip markdown fences and thinking tags from VLM output."""
    content = content.strip()
    # Remove <think>...</think> blocks (Gemma 4 thinking mode)
    content = re.sub(r"<\|?think\|?>.*?<\|?/think\|?>", "", content, flags=re.DOTALL)
    content = content.strip()
    # Remove markdown code fences
    if content.startswith("```"):
        content = content.split("\n", 1)[1] if "\n" in content else content[3:]
    if content.endswith("```"):
        content = content[:-3]
    return content.strip()


def _parse_vlm_response(content: str, detections: list[Detection]) -> DescriberResult:
    """Parse VLM JSON response into DescriberResult. Shared by all VLM describers."""
    content = _clean_json_content(content)

    if not content:
        logger.warning("vlm_empty_response")
        return _build_fallback(detections, "VLM")

    # Layer 1: Try standard JSON parse
    try:
        data = json.loads(content)
    except json.JSONDecodeError as e:
        logger.info("vlm_json_standard_failed_trying_repair", error=str(e))
        # Layer 2: Try json-repair
        try:
            repaired = repair_json(content, return_objects=True)
            if isinstance(repaired, dict):
                data = repaired
            else:
                data = json.loads(str(repaired))
            logger.info("vlm_json_repaired_ok")
        except Exception as repair_err:
            logger.warning(
                "vlm_json_repair_failed",
                original_error=str(e),
                repair_error=str(repair_err),
                content_length=len(content),
            )
            return _build_fallback(detections, "VLM")

    # Parse vehicle info
    veh = data.get("vehiculo", {})
    vehicle = VehicleDescription(
        vehicle_type=veh.get("tipo_estimado", "no_determinable"),
        main_color=veh.get("color_principal", "no_determinable"),
        view_angle=veh.get("vista", "no_determinable"),
    )

    # Parse damages
    danos = data.get("danos", data.get("damages", []))
    descriptions: list[RegionDescription] = []
    for d in danos:
        sev_raw = d.get("severidad", d.get("severity", 3))
        severity = max(1, min(5, int(sev_raw) if isinstance(sev_raw, (int, float)) else 3))

        descriptions.append(
            RegionDescription(
                damage_type=d.get("tipo", d.get("type", "otro")),
                severity=severity,
                vehicle_zone=d.get("zona_vehiculo", d.get("zone", "otro")),
                description=d.get("descripcion", d.get("description", "Daño detectado")),
                approximate_size=d.get("dimension_aprox", d.get("size")),
                affects_structure=d.get("afecta_estructura", d.get("structural", False)),
                repair_recommendation=d.get(
                    "reparacion_sugerida", d.get("recomendacion", d.get("repair", "evaluación_mecánica"))
                ),
                detected_by=d.get("detectado_por", d.get("detected_by", "ambos")),
                vlm_confidence=d.get("confianza_vlm", d.get("confidence")),
            )
        )

    additional = data.get("danos_adicionales_no_marcados", [])
    summary = data.get("resumen_general", data.get("summary", "Análisis completado."))
    urgency = data.get("nivel_urgencia", data.get("urgency_level", "medio"))
    recommendation = data.get("recomendacion_general", data.get("recommendation", ""))

    return DescriberResult(
        region_descriptions=descriptions,
        vehicle=vehicle,
        additional_damages=additional,
        summary=summary,
        urgency_level=urgency,
        recommendation=recommendation,
    )


def _build_fallback(detections: list[Detection], provider: str) -> DescriberResult:
    """Fallback when VLM response can't be parsed."""
    descriptions = [
        RegionDescription(
            damage_type=det.class_name,
            severity=3,
            vehicle_zone="otro",
            description=f"Daño tipo '{det.class_name}' detectado (descripción {provider} no disponible)",
            approximate_size=None,
            affects_structure=False,
            repair_recommendation="evaluación_mecánica",
            detected_by="yolo",
        )
        for det in detections
    ]
    return DescriberResult(
        region_descriptions=descriptions,
        summary=f"Análisis parcial: la descripción {provider} no pudo completarse.",
        urgency_level="medio",
    )
