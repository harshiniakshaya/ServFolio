from fastapi import Request, HTTPException, status
from fastapi.exceptions import RequestValidationError
from app.core.response import error_response

class CustomAppException(Exception):
    def __init__(self, message: str, status_code: int = status.HTTP_400_BAD_REQUEST, errors: any = None):
        self.message = message
        self.status_code = status_code
        self.errors = errors
        super().__init__(message)

def setup_exception_handlers(app):
    @app.exception_handler(CustomAppException)
    async def custom_app_exception_handler(request: Request, exc: CustomAppException):
        return error_response(message=exc.message, errors=exc.errors, status_code=exc.status_code)

    @app.exception_handler(HTTPException)
    async def http_exception_handler(request: Request, exc: HTTPException):
        return error_response(message=str(exc.detail), status_code=exc.status_code)

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError):
        formatted_errors = exc.errors()
        return error_response(
            message="Validation error in request payload",
            errors=formatted_errors,
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request: Request, exc: Exception):
        return error_response(
            message="An unexpected server error occurred",
            errors=str(exc),
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
