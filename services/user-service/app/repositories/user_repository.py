from typing import Optional, List, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.models.user_profile import UserProfile
from app.schemas.user import UserProfileCreate, UserProfileUpdate

class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, profile_id: str) -> Optional[UserProfile]:
        return self.db.query(UserProfile).filter(UserProfile.id == profile_id).first()

    def get_by_auth_id(self, auth_id: str) -> Optional[UserProfile]:
        return self.db.query(UserProfile).filter(UserProfile.auth_id == auth_id).first()

    def create(self, data: UserProfileCreate) -> UserProfile:
        profile = UserProfile(**data.model_dump())
        self.db.add(profile)
        self.db.commit()
        self.db.refresh(profile)
        return profile

    def update(self, profile: UserProfile, data: UserProfileUpdate) -> UserProfile:
        update_dict = data.model_dump(exclude_unset=True)
        for key, value in update_dict.items():
            setattr(profile, key, value)
        self.db.commit()
        self.db.refresh(profile)
        return profile

    def delete(self, profile: UserProfile) -> None:
        self.db.delete(profile)
        self.db.commit()

    def list_paginated(self, search: Optional[str] = None, page: int = 1, size: int = 10) -> Tuple[List[UserProfile], int]:
        query = self.db.query(UserProfile)
        if search:
            query = query.filter(
                or_(
                    UserProfile.name.ilike(f"%{search}%"),
                    UserProfile.email.ilike(f"%{search}%")
                )
            )
        total = query.count()
        results = query.offset((page - 1) * size).limit(size).all()
        return results, total
