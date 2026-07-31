from sqlalchemy import Column, String, Text
from app.models.base import BaseModel

class UserProfile(BaseModel):
    __tablename__ = "user_profiles"

    auth_id = Column(String(36), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False)
    email = Column(String(255), index=True, nullable=False)
    phone = Column(String(50), nullable=True)
    bio = Column(Text, nullable=True)
    avatar_url = Column(String(500), nullable=True)
    location = Column(String(255), nullable=True)
