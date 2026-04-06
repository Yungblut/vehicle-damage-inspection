import io
from pathlib import Path

import cv2
import numpy as np
from fastapi import UploadFile

from app.config import settings
from app.core.exceptions import InvalidImageError

MAGIC_BYTES = {
    b"\x89PNG": "png",
    b"\xff\xd8\xff": "jpg",
}


def _check_magic_bytes(data: bytes) -> bool:
    for magic in MAGIC_BYTES:
        if data[: len(magic)] == magic:
            return True
    return False


async def validate_upload(file: UploadFile) -> bytes:
    if not file.filename:
        raise InvalidImageError("No se proporcionó nombre de archivo")

    ext = Path(file.filename).suffix.lower().lstrip(".")
    if ext not in settings.allowed_extensions:
        raise InvalidImageError(
            f"Extensión '{ext}' no permitida. Use: {', '.join(settings.allowed_extensions)}"
        )

    data = await file.read()

    if not data:
        raise InvalidImageError("El archivo está vacío")

    max_bytes = settings.max_image_size_mb * 1024 * 1024
    if len(data) > max_bytes:
        raise InvalidImageError(
            f"El archivo excede el límite de {settings.max_image_size_mb} MB"
        )

    if not _check_magic_bytes(data):
        raise InvalidImageError(
            "El contenido del archivo no corresponde a una imagen válida (PNG/JPG)"
        )

    return data


def decode_image(data: bytes) -> np.ndarray:
    np_arr = np.frombuffer(data, dtype=np.uint8)
    image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    if image is None:
        raise InvalidImageError("No se pudo decodificar la imagen")
    return image


def encode_image_to_bytes(image: np.ndarray, ext: str = ".jpg") -> bytes:
    success, buffer = cv2.imencode(ext, image)
    if not success:
        raise InvalidImageError("No se pudo codificar la imagen")
    return buffer.tobytes()


def get_image_dimensions(image: np.ndarray) -> tuple[int, int]:
    h, w = image.shape[:2]
    return w, h
