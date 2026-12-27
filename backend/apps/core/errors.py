from rest_framework.response import Response
from rest_framework.views import exception_handler


class ServiceError(Exception):
    """Erreur métier renvoyée au frontend sous la forme {"message": "..."}."""

    def __init__(self, message, status=400):
        super().__init__(message)
        self.message = message
        self.status = status


def api_exception_handler(exc, context):
    if isinstance(exc, ServiceError):
        return Response({"message": exc.message}, status=exc.status)

    response = exception_handler(exc, context)
    if response is not None:
        data = response.data
        detail = data.get("detail") if isinstance(data, dict) else None
        response.data = {"message": str(detail) if detail else "Requête invalide."}
    return response
