import httpx
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from app.repositories.ngo_repository import NGORepository
from app.schemas.ngo import (
    NGOApplicationCreate, NGOApplicationResponse, NGOApplicationReview,
    NGOProfileUpdate, NGOProfileResponse
)
from app.core.exceptions import CustomAppException
from app.config.settings import settings

class NGOService:
    def __init__(self, db: Session):
        self.repo = NGORepository(db)

    def submit_application(self, data: NGOApplicationCreate) -> NGOApplicationResponse:
        existing = self.repo.get_application_by_reg_number(data.reg_number)
        if existing:
            raise CustomAppException(message="An application with this Registration Number already exists", status_code=400)

        app_obj = self.repo.create_application(data)
        return NGOApplicationResponse.model_validate(app_obj)

    def review_application(self, app_id: str, review: NGOApplicationReview) -> Dict[str, Any]:
        app_obj = self.repo.get_application_by_id(app_id)
        if not app_obj:
            raise CustomAppException(message="Application not found", status_code=404)

        if app_obj.status != "PENDING":
            raise CustomAppException(message=f"Application is already processed as {app_obj.status}", status_code=400)

        if review.status == "VERIFIED":
            # Call Auth Service to create Auth Account for NGO
            try:
                auth_payload = {
                    "email": app_obj.email,
                    "password": app_obj.initial_password,
                    "role": "NGO"
                }
                res = httpx.post(f"{settings.AUTH_SERVICE_URL}/api/auth/internal/create-account", json=auth_payload, timeout=10.0)
                if res.status_code not in (200, 201):
                    error_detail = res.json().get("message", "Failed to create Auth user")
                    raise CustomAppException(message=f"Auth Service error: {error_detail}", status_code=500)
                
                auth_data = res.json().get("data", {})
                auth_id = auth_data.get("id")
            except Exception as e:
                raise CustomAppException(message=f"Could not reach Auth Service to provision account: {str(e)}", status_code=500)

            # Create NGO Profile
            profile = self.repo.create_profile(auth_id=auth_id, app_obj=app_obj)
            updated_app = self.repo.update_application_status(app_obj, "VERIFIED")

            return {
                "application": NGOApplicationResponse.model_validate(updated_app).model_dump(mode="json"),
                "profile": NGOProfileResponse.model_validate(profile).model_dump(mode="json")
            }

        elif review.status == "REJECTED":
            updated_app = self.repo.update_application_status(app_obj, "REJECTED", rejection_reason=review.rejection_reason)
            return {
                "application": NGOApplicationResponse.model_validate(updated_app).model_dump(mode="json"),
                "profile": None
            }
        else:
            raise CustomAppException(message="Status must be VERIFIED or REJECTED", status_code=400)

    def list_applications(self, status: Optional[str] = None, page: int = 1, size: int = 10) -> Dict[str, Any]:
        apps, total = self.repo.list_applications(status=status, page=page, size=size)
        items = [NGOApplicationResponse.model_validate(a).model_dump(mode="json") for a in apps]
        return {
            "items": items,
            "total": total,
            "page": page,
            "size": size,
            "pages": (total + size - 1) // size if size > 0 else 0
        }

    def get_application(self, app_id: str) -> NGOApplicationResponse:
        app_obj = self.repo.get_application_by_id(app_id)
        if not app_obj:
            raise CustomAppException(message="Application not found", status_code=404)
        return NGOApplicationResponse.model_validate(app_obj)

    def get_profile_by_auth_id(self, auth_id: str) -> NGOProfileResponse:
        profile = self.repo.get_profile_by_auth_id(auth_id)
        if not profile:
            raise CustomAppException(message="NGO Profile not found", status_code=404)
        return NGOProfileResponse.model_validate(profile)

    def update_profile(self, profile_id: str, data: NGOProfileUpdate) -> NGOProfileResponse:
        profile = self.repo.get_profile_by_id(profile_id)
        if not profile:
            raise CustomAppException(message="NGO Profile not found", status_code=404)
        updated = self.repo.update_profile(profile, data)
        return NGOProfileResponse.model_validate(updated)

    def list_ngos(self, search: Optional[str] = None, page: int = 1, size: int = 10) -> Dict[str, Any]:
        ngos, total = self.repo.list_profiles(search=search, page=page, size=size)
        items = [NGOProfileResponse.model_validate(n).model_dump(mode="json") for n in ngos]
        return {
            "items": items,
            "total": total,
            "page": page,
            "size": size,
            "pages": (total + size - 1) // size if size > 0 else 0
        }

    def toggle_ngo_status(self, profile_id: str, is_enabled: bool) -> NGOProfileResponse:
        profile = self.repo.get_profile_by_id(profile_id)
        if not profile:
            raise CustomAppException(message="NGO Profile not found", status_code=404)
        updated = self.repo.update_profile(profile, NGOProfileUpdate(is_enabled=is_enabled))
        return NGOProfileResponse.model_validate(updated)

    def delete_ngo(self, profile_id: str) -> None:
        profile = self.repo.get_profile_by_id(profile_id)
        if not profile:
            raise CustomAppException(message="NGO Profile not found", status_code=404)
        self.repo.delete_profile(profile)
