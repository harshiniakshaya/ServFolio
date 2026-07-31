import enum
from sqlalchemy import Column, String, Boolean, Enum
from app.models.base import BaseModel

class UserRole(str, enum.Enum):
    ADMIN = "ADMIN"
    USER = "USER"
    NGO = "NGO"

class UserAuth(BaseModel):
    __tablename__ = "user_auth"

    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default=UserRole.USER)
    is_active = Column(Boolean, default=True, nullable=False)
