from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserProfileCreate, UserProfileUpdate, UserProfileResponse
from app.core.exceptions import CustomAppException

class UserService:
    def __init__(self, db: Session):
        self.repo = UserRepository(db)

    def get_profile_by_auth_id(self, auth_id: str) -> UserProfileResponse:
        profile = self.repo.get_by_auth_id(auth_id)
        if not profile:
            raise CustomAppException(message="User profile not found", status_code=404)
        return UserProfileResponse.model_validate(profile)

    def get_profile_by_id(self, profile_id: str) -> UserProfileResponse:
        profile = self.repo.get_by_id(profile_id)
        if not profile:
            raise CustomAppException(message="User profile not found", status_code=404)
        return UserProfileResponse.model_validate(profile)

    def create_or_update_profile(self, data: UserProfileCreate) -> UserProfileResponse:
        existing = self.repo.get_by_auth_id(data.auth_id)
        if existing:
            update_data = UserProfileUpdate(
                name=data.name,
                phone=data.phone,
                bio=data.bio,
                avatar_url=data.avatar_url,
                location=data.location
            )
            updated = self.repo.update(existing, update_data)
            return UserProfileResponse.model_validate(updated)
        
        created = self.repo.create(data)
        return UserProfileResponse.model_validate(created)

    def update_profile(self, auth_id: str, data: UserProfileUpdate) -> UserProfileResponse:
        profile = self.repo.get_by_auth_id(auth_id)
        if not profile:
            raise CustomAppException(message="User profile not found", status_code=404)
        updated = self.repo.update(profile, data)
        return UserProfileResponse.model_validate(updated)

    def list_users(self, search: Optional[str] = None, page: int = 1, size: int = 10) -> Dict[str, Any]:
        profiles, total = self.repo.list_paginated(search=search, page=page, size=size)
        items = [UserProfileResponse.model_validate(p).model_dump(mode="json") for p in profiles]
        return {
            "items": items,
            "total": total,
            "page": page,
            "size": size,
            "pages": (total + size - 1) // size if size > 0 else 0
        }
