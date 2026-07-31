import httpx
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from app.repositories.admin_repository import AdminRepository
from app.schemas.admin import AdminCreate, AdminUpdate, AdminResponse
from app.core.exceptions import CustomAppException
from app.config.settings import settings

class AdminService:
    def __init__(self, db: Session):
        self.repo = AdminRepository(db)

    def create_admin(self, data: AdminCreate) -> AdminResponse:
        existing = self.repo.get_by_email(data.email)
        if existing:
            raise CustomAppException(message="Admin with this email already exists", status_code=400)

        # Call Auth Service to register Auth credentials
        try:
            auth_payload = {
                "email": data.email,
                "password": data.password,
                "role": "ADMIN"
            }
            res = httpx.post(f"{settings.AUTH_SERVICE_URL}/api/auth/internal/create-account", json=auth_payload, timeout=10.0)
            if res.status_code not in (200, 201):
                err = res.json().get("message", "Auth account creation failed")
                raise CustomAppException(message=f"Auth error: {err}", status_code=400)

            auth_data = res.json().get("data", {})
            auth_id = auth_data.get("id")
        except Exception as e:
            raise CustomAppException(message=f"Could not connect to Auth Service: {str(e)}", status_code=500)

        admin = self.repo.create(auth_id=auth_id, name=data.name, email=data.email, role=data.role)
        return AdminResponse.model_validate(admin)

    def get_admin(self, admin_id: str) -> AdminResponse:
        admin = self.repo.get_by_id(admin_id)
        if not admin:
            raise CustomAppException(message="Admin not found", status_code=404)
        return AdminResponse.model_validate(admin)

    def update_admin(self, admin_id: str, data: AdminUpdate) -> AdminResponse:
        admin = self.repo.get_by_id(admin_id)
        if not admin:
            raise CustomAppException(message="Admin not found", status_code=404)
        updated = self.repo.update(admin, data)
        return AdminResponse.model_validate(updated)

    def delete_admin(self, admin_id: str) -> None:
        admin = self.repo.get_by_id(admin_id)
        if not admin:
            raise CustomAppException(message="Admin not found", status_code=404)
        self.repo.delete(admin)

    def list_admins(self, search: Optional[str] = None, page: int = 1, size: int = 10) -> Dict[str, Any]:
        admins, total = self.repo.list_paginated(search=search, page=page, size=size)
        items = [AdminResponse.model_validate(a).model_dump(mode="json") for a in admins]
        return {
            "items": items,
            "total": total,
            "page": page,
            "size": size,
            "pages": (total + size - 1) // size if size > 0 else 0
        }
