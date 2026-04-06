import asyncio

import structlog
from fastapi import APIRouter, Query, UploadFile

from app.config import settings
from app.core.exceptions import ModelNotLoadedError
from app.core.image_utils import decode_image, validate_upload
from app.models.schemas import DamageAnalysisResponse, ModelsResponse
from app.services.pipeline import DamageInspectionPipeline
from app.state import ml_models

logger = structlog.get_logger()
router = APIRouter()

VALID_VLM_PROVIDERS = {"ollama", "gemini", "claude", "openai", "yolo_only"}


@router.post("/analyze", response_model=DamageAnalysisResponse)
async def analyze_damage(
    image: UploadFile,
    vlm_mode: str | None = Query(default=None, description="Override VLM mode for this request"),
) -> DamageAnalysisResponse:
    pipeline: DamageInspectionPipeline | None = ml_models.get("pipeline")
    if pipeline is None:
        raise ModelNotLoadedError()

    data = await validate_upload(image)
    img = await asyncio.to_thread(decode_image, data)

    logger.info(
        "analyzing_image",
        filename=image.filename,
        dimensions=f"{img.shape[1]}x{img.shape[0]}",
        vlm_mode_override=vlm_mode,
    )

    # If vlm_mode override requested, create temp describer
    describer_override = None
    vlm_mode_override = None
    if vlm_mode and vlm_mode != pipeline.vlm_mode:
        provider = vlm_mode.split(":")[0]
        if provider in VALID_VLM_PROVIDERS:
            from app.main import create_describer
            try:
                describer_override = create_describer(vlm_mode)
                vlm_mode_override = vlm_mode
                logger.info("vlm_mode_override", mode=vlm_mode)
            except Exception as e:
                logger.warning("vlm_mode_override_failed", mode=vlm_mode, error=str(e))

    result = await pipeline.process(
        img,
        describer_override=describer_override,
        vlm_mode_override=vlm_mode_override,
    )

    logger.info(
        "analysis_complete",
        damages=result.total_damages,
        time_ms=result.processing_time_ms,
        vlm_mode=result.vlm_mode,
    )

    return result


@router.get("/models", response_model=ModelsResponse)
async def list_models() -> ModelsResponse:
    return ModelsResponse(
        vlm_modes=sorted(VALID_VLM_PROVIDERS),
        current_mode=settings.vlm_mode,
        yolo_model=settings.yolo_model_path,
    )
