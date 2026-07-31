from typing import Optional, List, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.models.admin import Admin
from app.schemas.admin import AdminUpdate

class AdminRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, auth_id: str, name: str, email: str, role: str = "ADMIN") -> Admin:
        admin = Admin(auth_id=auth_id, name=name, email=email.lower().strip(), role=role)
        self.db.add(admin)
        self.db.commit()
        self.db.refresh(admin)
        return admin

    def get_by_id(self, admin_id: str) -> Optional[Admin]:
        return self.db.query(Admin).filter(Admin.id == admin_id).first()

    def get_by_email(self, email: str) -> Optional[Admin]:
        return self.db.query(Admin).filter(Admin.email == email.lower().strip()).first()

    def get_by_auth_id(self, auth_id: str) -> Optional[Admin]:
        return self.db.query(Admin).filter(Admin.auth_id == auth_id).first()

    def list_paginated(self, search: Optional[str] = None, page: int = 1, size: int = 10) -> Tuple[List[Admin], int]:
        query = self.db.query(Admin)
        if search:
            query = query.filter(
                or_(
                    Admin.name.ilike(f"%{search}%"),
                    Admin.email.ilike(f"%{search}%")
                )
            )
        total = query.count()
        results = query.order_by(Admin.created_at.desc()).offset((page - 1) * size).limit(size).all()
        return results, total

    def update(self, admin: Admin, data: AdminUpdate) -> Admin:
        update_dict = data.model_dump(exclude_unset=True)
        for key, val in update_dict.items():
            setattr(admin, key, val)
        self.db.commit()
        self.db.refresh(admin)
        return admin

    def delete(self, admin: Admin) -> None:
        self.db.delete(admin)
        self.db.commit()
