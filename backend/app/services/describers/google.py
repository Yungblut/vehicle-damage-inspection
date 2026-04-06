import structlog
from google import genai
from google.genai import types

from app.config import settings
from app.services.damage_detector import Detection
from app.services.describers.base import DescriberResult, DescriberStrategy
from app.services.describers.ollama import _build_fallback, _parse_vlm_response
from app.services.prompts.damage_prompt import SYSTEM_PROMPT, build_user_prompt

logger = structlog.get_logger()


class GeminiDescriber(DescriberStrategy):
    def __init__(self):
        self.client = genai.Client(api_key=settings.google_api_key)
        self.model = settings.gemini_model

    async def describe(
        self,
        image_bytes: bytes,
        detections: list[Detection],
        annotated: bool = True,
    ) -> DescriberResult:
        user_prompt = build_user_prompt(detections, annotated=annotated)

        parts: list[types.Part] = [
            types.Part.from_bytes(data=image_bytes, mime_type="image/jpeg"),
            types.Part.from_text(text=user_prompt),
        ]

        logger.info("gemini_request", model=self.model, detections=len(detections))

        try:
            response = await self.client.aio.models.generate_content(
                model=self.model,
                contents=[types.Content(role="user", parts=parts)],
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_PROMPT,
                    temperature=0.3,
                    max_output_tokens=4096,
                    response_mime_type="application/json",
                ),
            )
            text = response.text
        except Exception as e:
            logger.error("gemini_api_error", error=str(e))
            return _build_fallback(detections, "Gemini")

        logger.info("gemini_response_received", length=len(text))
        return _parse_vlm_response(text, detections)
