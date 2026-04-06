import base64

import structlog
from openai import AsyncOpenAI

from app.config import settings
from app.services.damage_detector import Detection
from app.services.describers.base import DescriberResult, DescriberStrategy
from app.services.describers.ollama import _build_fallback, _parse_vlm_response
from app.services.prompts.damage_prompt import SYSTEM_PROMPT, build_user_prompt

logger = structlog.get_logger()


class GPTDescriber(DescriberStrategy):
    def __init__(self):
        self.client = AsyncOpenAI(api_key=settings.openai_api_key)
        self.model = settings.openai_model

    async def describe(
        self,
        image_bytes: bytes,
        detections: list[Detection],
        annotated: bool = True,
    ) -> DescriberResult:
        user_prompt = build_user_prompt(detections, annotated=annotated)
        b64 = base64.b64encode(image_bytes).decode("utf-8")

        content: list[dict] = [
            {
                "type": "image_url",
                "image_url": {"url": f"data:image/jpeg;base64,{b64}", "detail": "high"},
            },
            {"type": "text", "text": user_prompt},
        ]

        logger.info("openai_request", model=self.model, detections=len(detections))

        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": content},
                ],
                max_tokens=4096,
                temperature=0.3,
                response_format={"type": "json_object"},
            )
            text = response.choices[0].message.content or "{}"
        except Exception as e:
            logger.error("openai_api_error", error=str(e))
            return _build_fallback(detections, "GPT")

        logger.info("openai_response_received", length=len(text))
        return _parse_vlm_response(text, detections)
