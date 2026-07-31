from sqlalchemy import Column, String
from app.models.base import BaseModel

class Admin(BaseModel):
    __tablename__ = "admins"

    auth_id = Column(String(36), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    role = Column(String(50), default="ADMIN", nullable=False)
