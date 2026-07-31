import enum
from sqlalchemy import Column, String, Text, Boolean
from app.models.base import BaseModel

class ApplicationStatus(str, enum.Enum):
    PENDING = "PENDING"
    VERIFIED = "VERIFIED"
    REJECTED = "REJECTED"

class NGOApplication(BaseModel):
    __tablename__ = "ngo_applications"

    org_name = Column(String(255), nullable=False)
    reg_number = Column(String(100), unique=True, index=True, nullable=False)
    contact_person = Column(String(255), nullable=False)
    email = Column(String(255), index=True, nullable=False)
    phone = Column(String(50), nullable=False)
    address = Column(Text, nullable=False)
    description = Column(Text, nullable=False)
    website = Column(String(255), nullable=True)
    document_url = Column(String(500), nullable=True)
    initial_password = Column(String(255), nullable=False)
    status = Column(String(20), default=ApplicationStatus.PENDING, nullable=False)
    rejection_reason = Column(Text, nullable=True)

class NGOProfile(BaseModel):
    __tablename__ = "ngo_profiles"

    auth_id = Column(String(36), unique=True, index=True, nullable=False)
    application_id = Column(String(36), nullable=True)
    org_name = Column(String(255), nullable=False)
    reg_number = Column(String(100), unique=True, nullable=False)
    contact_person = Column(String(255), nullable=False)
    email = Column(String(255), index=True, nullable=False)
    phone = Column(String(50), nullable=False)
    address = Column(Text, nullable=False)
    description = Column(Text, nullable=False)
    website = Column(String(255), nullable=True)
    is_enabled = Column(Boolean, default=True, nullable=False)
