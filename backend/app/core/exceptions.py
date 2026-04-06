class CrashReaderException(Exception):
    def __init__(self, message: str, status_code: int = 500):
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)


class InvalidImageError(CrashReaderException):
    def __init__(self, message: str = "Imagen inválida"):
        super().__init__(message=message, status_code=422)


class ModelNotLoadedError(CrashReaderException):
    def __init__(self, message: str = "Modelos no cargados. Intente nuevamente en unos segundos."):
        super().__init__(message=message, status_code=503)


class DetectionError(CrashReaderException):
    def __init__(self, message: str = "Error durante la detección de daños"):
        super().__init__(message=message, status_code=500)


class DescriptionError(CrashReaderException):
    def __init__(self, message: str = "Error durante la descripción de daños"):
        super().__init__(message=message, status_code=500)
