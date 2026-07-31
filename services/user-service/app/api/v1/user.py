from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.user import UserProfileCreate, UserProfileUpdate
from app.services.user_service import UserService
from app.core.response import success_response

router = APIRouter(prefix="/api/users", tags=["Users"])

@router.get("/profile/{auth_id}")
def get_profile(auth_id: str, db: Session = Depends(get_db)):
    service = UserService(db)
    profile = service.get_profile_by_auth_id(auth_id)
    return success_response(data=profile.model_dump(mode="json"), message="Profile fetched successfully")

@router.put("/profile/{auth_id}")
def update_profile(auth_id: str, request: UserProfileUpdate, db: Session = Depends(get_db)):
    service = UserService(db)
    updated = service.update_profile(auth_id, request)
    return success_response(data=updated.model_dump(mode="json"), message="Profile updated successfully")

@router.post("/profile")
def create_profile(request: UserProfileCreate, db: Session = Depends(get_db)):
    service = UserService(db)
    profile = service.create_or_update_profile(request)
    return success_response(data=profile.model_dump(mode="json"), message="Profile saved successfully", status_code=201)

@router.get("")
def list_users(
    search: Optional[str] = Query(None, description="Search by name or email"),
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db)
):
    service = UserService(db)
    res = service.list_users(search=search, page=page, size=size)
    return success_response(data=res, message="Users list retrieved")
