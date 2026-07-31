from typing import Optional, List
from sqlalchemy.orm import Session
from app.models.user_auth import UserAuth, UserRole

class AuthRepository:
    """
    Repository class encapsulating database operations for UserAuth entity.
    Follows Repository Pattern for clean data access abstraction.
    """
    def __init__(self, db: Session):
        self.db = db

    def get_by_email(self, email: str) -> Optional[UserAuth]:
        return self.db.query(UserAuth).filter(UserAuth.email == email.lower().strip()).first()

    def get_by_id(self, user_id: str) -> Optional[UserAuth]:
        return self.db.query(UserAuth).filter(UserAuth.id == user_id).first()

    def create(self, email: str, hashed_password: str, role: str = UserRole.USER, is_active: bool = True) -> UserAuth:
        user = UserAuth(
            email=email.lower().strip(),
            hashed_password=hashed_password,
            role=role,
            is_active=is_active
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def update_password(self, user: UserAuth, new_hashed_password: str) -> UserAuth:
        user.hashed_password = new_hashed_password
        self.db.commit()
        self.db.refresh(user)
        return user

    def update_status(self, user: UserAuth, is_active: bool) -> UserAuth:
        user.is_active = is_active
        self.db.commit()
        self.db.refresh(user)
        return user

    def list_users(self, role: Optional[str] = None) -> List[UserAuth]:
        query = self.db.query(UserAuth)
        if role:
            query = query.filter(UserAuth.role == role)
        return query.all()
