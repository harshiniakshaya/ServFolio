from typing import Generic, TypeVar, Optional, Any
from pydantic import BaseModel
from fastapi.responses import JSONResponse

DataT = TypeVar("DataT")

class StandardResponse(BaseModel, Generic[DataT]):
    """
    Standardized API Response envelope as specified in ServFolio architecture.
    """
    success: bool
    message: str
    data: Optional[DataT] = None
    errors: Optional[Any] = None

def success_response(data: Any = None, message: str = "Operation successful", status_code: int = 200) -> JSONResponse:
    """
    Helper function to generate a consistent JSON success response.
    """
    content = {
        "success": True,
        "message": message,
        "data": data,
        "errors": None
    }
    return JSONResponse(status_code=status_code, content=content)

def error_response(message: str = "An error occurred", errors: Any = None, status_code: int = 400) -> JSONResponse:
    """
    Helper function to generate a consistent JSON error response.
    """
    content = {
        "success": False,
        "message": message,
        "data": None,
        "errors": errors
    }
    return JSONResponse(status_code=status_code, content=content)
