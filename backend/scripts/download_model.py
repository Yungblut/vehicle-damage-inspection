"""Download YOLOv11 car damage detection model from HuggingFace."""
import os
from pathlib import Path

from huggingface_hub import hf_hub_download


REPO_ID = "harpreetsahota/car-dd-segmentation-yolov11"
FILENAME = "best.pt"
TARGET_DIR = os.environ.get("CRASH_YOLO_MODEL_DIR", "/app/models")
TARGET_NAME = "yolo_car_damage.pt"


def main():
    target_path = Path(TARGET_DIR) / TARGET_NAME

    if target_path.exists():
        print(f"Model already exists at {target_path}")
        return

    print(f"Downloading model from {REPO_ID}...")
    downloaded_path = hf_hub_download(
        repo_id=REPO_ID,
        filename=FILENAME,
        local_dir=TARGET_DIR,
    )

    # Rename to standard name
    dl_path = Path(downloaded_path)
    if dl_path.name != TARGET_NAME:
        dl_path.rename(target_path)

    print(f"Model saved to {target_path}")


if __name__ == "__main__":
    main()
