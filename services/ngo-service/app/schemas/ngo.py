from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field

class NGOApplicationCreate(BaseModel):
    org_name: str
    reg_number: str
    contact_person: str
    email: EmailStr
    phone: str
    address: str
    description: str
    website: Optional[str] = None
    document_url: Optional[str] = None
    password: str = Field(..., min_length=6, description="Initial password for NGO login upon approval")

class NGOApplicationResponse(BaseModel):
    id: str
    org_name: str
    reg_number: str
    contact_person: str
    email: str
    phone: str
    address: str
    description: str
    website: Optional[str] = None
    document_url: Optional[str] = None
    status: str
    rejection_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class NGOApplicationReview(BaseModel):
    status: str = Field(..., description="VERIFIED or REJECTED")
    rejection_reason: Optional[str] = None

class NGOProfileUpdate(BaseModel):
    org_name: Optional[str] = None
    contact_person: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    description: Optional[str] = None
    website: Optional[str] = None
    is_enabled: Optional[bool] = None

class NGOProfileResponse(BaseModel):
    id: str
    auth_id: str
    application_id: Optional[str] = None
    org_name: str
    reg_number: str
    contact_person: str
    email: str
    phone: str
    address: str
    description: str
    website: Optional[str] = None
    is_enabled: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
