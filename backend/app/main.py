from contextlib import asynccontextmanager

import structlog
import torch
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.router import api_router
from app.config import settings
from app.core.exceptions import CrashReaderException
from app.core.logging_config import setup_logging
from app.services.damage_detector import DamageDetector
from app.services.image_annotator import ImageAnnotator
from app.services.describers.yolo_only import YoloOnlyDescriber
from app.services.pipeline import DamageInspectionPipeline
from app.state import ml_models

logger = structlog.get_logger()


def create_describer(mode: str | None = None):
    mode = mode or settings.vlm_mode

    # Support "ollama:model_name" format for specific Ollama models
    if mode.startswith("ollama"):
        from app.services.describers.ollama import OllamaDescriber
        if ":" in mode and mode != "ollama":
            # e.g. "ollama:gemma4:26b" -> model = "gemma4:26b"
            ollama_model = mode.split(":", 1)[1]
            return OllamaDescriber(model=ollama_model)
        return OllamaDescriber()
    elif mode == "claude":
        from app.services.describers.anthropic import ClaudeDescriber
        return ClaudeDescriber()
    elif mode == "gemini":
        from app.services.describers.google import GeminiDescriber
        return GeminiDescriber()
    elif mode == "openai":
        from app.services.describers.openai import GPTDescriber
        return GPTDescriber()
    else:
        return YoloOnlyDescriber()


@asynccontextmanager
async def lifespan(app: FastAPI):
    setup_logging()
    logger.info(
        "starting_crash_reader",
        vlm_mode=settings.vlm_mode,
        gpu_available=torch.cuda.is_available(),
    )

    # Load YOLO model + annotator
    detector = DamageDetector()
    annotator = ImageAnnotator()

    # Create VLM describer based on configured mode
    try:
        describer = create_describer()
        vlm_mode = settings.vlm_mode
        logger.info("describer_loaded", mode=vlm_mode)
    except Exception as e:
        logger.warning("describer_fallback", error=str(e), fallback="yolo_only")
        describer = YoloOnlyDescriber()
        vlm_mode = "yolo_only"

    # Assemble pipeline
    ml_models["pipeline"] = DamageInspectionPipeline(
        detector=detector,
        annotator=annotator,
        describer=describer,
        vlm_mode=vlm_mode,
    )
    ml_models["detector"] = detector

    logger.info("crash_reader_ready", vlm_mode=vlm_mode)
    yield

    # Shutdown
    ml_models.clear()
    if torch.cuda.is_available():
        torch.cuda.empty_cache()
    logger.info("crash_reader_shutdown")


app = FastAPI(
    title=settings.app_name,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.api_v1_prefix)


@app.exception_handler(CrashReaderException)
async def crash_reader_exception_handler(
    request: Request, exc: CrashReaderException
) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={"success": False, "message": exc.message},
    )
