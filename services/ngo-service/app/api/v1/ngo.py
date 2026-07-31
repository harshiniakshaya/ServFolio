from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.ngo import (
    NGOApplicationCreate, NGOApplicationReview, NGOProfileUpdate
)
from app.services.ngo_service import NGOService
from app.core.response import success_response

router = APIRouter(prefix="/api/ngos", tags=["NGO Services"])

@router.post("/apply")
def submit_ngo_application(request: NGOApplicationCreate, db: Session = Depends(get_db)):
    service = NGOService(db)
    res = service.submit_application(request)
    return success_response(data=res.model_dump(mode="json"), message="NGO application submitted successfully. Pending Admin approval.", status_code=201)

@router.get("/applications")
def list_ngo_applications(
    status: Optional[str] = Query(None, description="Filter by status PENDING, VERIFIED, REJECTED"),
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db)
):
    service = NGOService(db)
    res = service.list_applications(status=status, page=page, size=size)
    return success_response(data=res, message="NGO applications retrieved")

@router.get("/applications/{app_id}")
def get_ngo_application(app_id: str, db: Session = Depends(get_db)):
    service = NGOService(db)
    res = service.get_application(app_id)
    return success_response(data=res.model_dump(mode="json"), message="NGO application details retrieved")

@router.post("/applications/{app_id}/review")
def review_ngo_application(app_id: str, review: NGOApplicationReview, db: Session = Depends(get_db)):
    service = NGOService(db)
    res = service.review_application(app_id, review)
    return success_response(data=res, message=f"Application status updated to {review.status}")

@router.get("/profile/auth/{auth_id}")
def get_profile_by_auth_id(auth_id: str, db: Session = Depends(get_db)):
    service = NGOService(db)
    profile = service.get_profile_by_auth_id(auth_id)
    return success_response(data=profile.model_dump(mode="json"), message="NGO Profile retrieved")

@router.put("/profile/{profile_id}")
def update_ngo_profile(profile_id: str, request: NGOProfileUpdate, db: Session = Depends(get_db)):
    service = NGOService(db)
    updated = service.update_profile(profile_id, request)
    return success_response(data=updated.model_dump(mode="json"), message="NGO Profile updated")

@router.get("")
def list_ngos(
    search: Optional[str] = Query(None, description="Search by organization name, email or reg number"),
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db)
):
    service = NGOService(db)
    res = service.list_ngos(search=search, page=page, size=size)
    return success_response(data=res, message="NGO directory retrieved")

@router.patch("/{profile_id}/status")
def toggle_ngo_status(profile_id: str, is_enabled: bool = Query(...), db: Session = Depends(get_db)):
    service = NGOService(db)
    res = service.toggle_ngo_status(profile_id, is_enabled)
    status_str = "enabled" if is_enabled else "disabled"
    return success_response(data=res.model_dump(mode="json"), message=f"NGO organization has been {status_str}")

@router.delete("/{profile_id}")
def delete_ngo(profile_id: str, db: Session = Depends(get_db)):
    service = NGOService(db)
    service.delete_ngo(profile_id)
    return success_response(message="NGO organization deleted successfully")
