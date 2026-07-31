from typing import Generic, TypeVar, Optional, Any
from pydantic import BaseModel
from fastapi.responses import JSONResponse

DataT = TypeVar("DataT")

class StandardResponse(BaseModel, Generic[DataT]):
    success: bool
    message: str
    data: Optional[DataT] = None
    errors: Optional[Any] = None

def success_response(data: Any = None, message: str = "Operation successful", status_code: int = 200) -> JSONResponse:
    return JSONResponse(status_code=status_code, content={
        "success": True,
        "message": message,
        "data": data,
        "errors": None
    })

def error_response(message: str = "An error occurred", errors: Any = None, status_code: int = 400) -> JSONResponse:
    return JSONResponse(status_code=status_code, content={
        "success": False,
        "message": message,
        "data": None,
        "errors": errors
    })
