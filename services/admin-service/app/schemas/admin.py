from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field

class AdminCreate(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(..., min_length=6)
    role: str = "ADMIN"

class AdminUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None

class AdminResponse(BaseModel):
    id: str
    auth_id: str
    name: str
    email: str
    role: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
