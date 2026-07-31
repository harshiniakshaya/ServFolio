from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.admin import AdminCreate, AdminUpdate
from app.services.admin_service import AdminService
from app.core.response import success_response

router = APIRouter(prefix="/api/admins", tags=["Admins"])

@router.post("")
def create_admin(request: AdminCreate, db: Session = Depends(get_db)):
    service = AdminService(db)
    res = service.create_admin(request)
    return success_response(data=res.model_dump(mode="json"), message="Admin user created successfully", status_code=201)

@router.get("")
def list_admins(
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db)
):
    service = AdminService(db)
    res = service.list_admins(search=search, page=page, size=size)
    return success_response(data=res, message="Admins list retrieved")

@router.get("/me/{auth_id}")
def get_admin_by_auth_id(auth_id: str, db: Session = Depends(get_db)):
    service = AdminService(db)
    admin = service.repo.get_by_auth_id(auth_id)
    if not admin:
        return success_response(data=None, message="Admin profile not found", status_code=404)
    return success_response(data={
        "id": admin.id,
        "auth_id": admin.auth_id,
        "name": admin.name,
        "email": admin.email,
        "role": admin.role
    }, message="Admin profile fetched")

@router.get("/{admin_id}")
def get_admin(admin_id: str, db: Session = Depends(get_db)):
    service = AdminService(db)
    res = service.get_admin(admin_id)
    return success_response(data=res.model_dump(mode="json"), message="Admin details retrieved")

@router.put("/{admin_id}")
def update_admin(admin_id: str, request: AdminUpdate, db: Session = Depends(get_db)):
    service = AdminService(db)
    res = service.update_admin(admin_id, request)
    return success_response(data=res.model_dump(mode="json"), message="Admin details updated")

@router.delete("/{admin_id}")
def delete_admin(admin_id: str, db: Session = Depends(get_db)):
    service = AdminService(db)
    service.delete_admin(admin_id)
    return success_response(message="Admin deleted successfully")
