import torch
from fastapi import APIRouter

from app.config import settings
from app.models.schemas import HealthResponse
from app.state import ml_models

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health_check() -> HealthResponse:
    gpu_available = torch.cuda.is_available()
    gpu_name = torch.cuda.get_device_name(0) if gpu_available else None
    models_loaded = "pipeline" in ml_models

    status = "healthy" if models_loaded else "degraded"

    return HealthResponse(
        status=status,
        gpu_available=gpu_available,
        gpu_name=gpu_name,
        models_loaded=models_loaded,
        vlm_mode=settings.vlm_mode,
    )
