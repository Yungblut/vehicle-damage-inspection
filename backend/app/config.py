from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Crash Reader API"
    debug: bool = False
    api_v1_prefix: str = "/api/v1"

    # YOLO Detection (GPU)
    yolo_model_path: str = "/app/models/yolo_car_damage.pt"
    yolo_model_path_secondary: str = "/app/models/yolo_reverend.pt"
    yolo_ensemble: bool = True
    yolo_confidence_threshold: float = 0.30
    yolo_iou_threshold: float = 0.45
    yolo_imgsz: int = 1024
    yolo_device: str = "0"

    # VLM Mode: "ollama" | "gemini" | "claude" | "openai" | "yolo_only"
    vlm_mode: str = "ollama"

    # Ollama (local VLM)
    ollama_base_url: str = "http://ollama:11434"
    ollama_model: str = "gemma4:26b"
    ollama_timeout: int = 180

    # API keys
    anthropic_api_key: str = ""
    google_api_key: str = ""
    openai_api_key: str = ""

    # API model names
    claude_model: str = "claude-sonnet-4-20250514"
    gemini_model: str = "gemini-2.5-flash"
    openai_model: str = "gpt-4o"

    # Visual prompting (Opcion B+)
    annotate_image: bool = True
    crop_padding_pct: float = 0.10

    # Image constraints
    max_image_size_mb: int = 15
    allowed_extensions: set[str] = {"png", "jpg", "jpeg"}

    # CORS (comma-separated string in .env, e.g. "http://localhost:3000,http://localhost:5173")
    cors_origins: str = "http://localhost:3000"

    model_config = {"env_prefix": "CRASH_", "env_file": ".env"}

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
