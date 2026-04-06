import base64

import anthropic
import structlog

from app.config import settings
from app.services.damage_detector import Detection
from app.services.describers.base import DescriberResult, DescriberStrategy
from app.services.describers.ollama import _build_fallback, _parse_vlm_response
from app.services.prompts.damage_prompt import SYSTEM_PROMPT, build_user_prompt

logger = structlog.get_logger()


class ClaudeDescriber(DescriberStrategy):
    def __init__(self):
        self.client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)
        self.model = settings.claude_model

    async def describe(
        self,
        image_bytes: bytes,
        detections: list[Detection],
        annotated: bool = True,
    ) -> DescriberResult:
        user_prompt = build_user_prompt(detections, annotated=annotated)

        content: list[dict] = [
            {
                "type": "image",
                "source": {
                    "type": "base64",
                    "media_type": "image/jpeg",
                    "data": base64.b64encode(image_bytes).decode("utf-8"),
                },
            },
            {"type": "text", "text": user_prompt},
        ]

        logger.info("claude_request", model=self.model, detections=len(detections))

        try:
            response = await self.client.messages.create(
                model=self.model,
                max_tokens=4096,
                system=SYSTEM_PROMPT,
                messages=[{"role": "user", "content": content}],
                temperature=0.3,
            )
            text = response.content[0].text
        except Exception as e:
            logger.error("claude_api_error", error=str(e))
            return _build_fallback(detections, "Claude")

        logger.info("claude_response_received", length=len(text))
        return _parse_vlm_response(text, detections)
