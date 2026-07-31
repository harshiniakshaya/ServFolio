from typing import Optional, List, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.models.ngo import NGOApplication, NGOProfile, ApplicationStatus
from app.schemas.ngo import NGOApplicationCreate, NGOProfileUpdate

class NGORepository:
    def __init__(self, db: Session):
        self.db = db

    # NGO Applications
    def create_application(self, data: NGOApplicationCreate) -> NGOApplication:
        app_data = data.model_dump()
        initial_pwd = app_data.pop("password")
        application = NGOApplication(**app_data, initial_password=initial_pwd, status=ApplicationStatus.PENDING)
        self.db.add(application)
        self.db.commit()
        self.db.refresh(application)
        return application

    def get_application_by_id(self, app_id: str) -> Optional[NGOApplication]:
        return self.db.query(NGOApplication).filter(NGOApplication.id == app_id).first()

    def get_application_by_reg_number(self, reg_num: str) -> Optional[NGOApplication]:
        return self.db.query(NGOApplication).filter(NGOApplication.reg_number == reg_num).first()

    def list_applications(self, status: Optional[str] = None, page: int = 1, size: int = 10) -> Tuple[List[NGOApplication], int]:
        query = self.db.query(NGOApplication)
        if status:
            query = query.filter(NGOApplication.status == status)
        total = query.count()
        results = query.order_by(NGOApplication.created_at.desc()).offset((page - 1) * size).limit(size).all()
        return results, total

    def update_application_status(self, app_obj: NGOApplication, status: str, rejection_reason: Optional[str] = None) -> NGOApplication:
        app_obj.status = status
        if rejection_reason:
            app_obj.rejection_reason = rejection_reason
        self.db.commit()
        self.db.refresh(app_obj)
        return app_obj

    # NGO Profiles
    def create_profile(self, auth_id: str, app_obj: NGOApplication) -> NGOProfile:
        profile = NGOProfile(
            auth_id=auth_id,
            application_id=app_obj.id,
            org_name=app_obj.org_name,
            reg_number=app_obj.reg_number,
            contact_person=app_obj.contact_person,
            email=app_obj.email,
            phone=app_obj.phone,
            address=app_obj.address,
            description=app_obj.description,
            website=app_obj.website,
            is_enabled=True
        )
        self.db.add(profile)
        self.db.commit()
        self.db.refresh(profile)
        return profile

    def get_profile_by_auth_id(self, auth_id: str) -> Optional[NGOProfile]:
        return self.db.query(NGOProfile).filter(NGOProfile.auth_id == auth_id).first()

    def get_profile_by_id(self, profile_id: str) -> Optional[NGOProfile]:
        return self.db.query(NGOProfile).filter(NGOProfile.id == profile_id).first()

    def list_profiles(self, search: Optional[str] = None, page: int = 1, size: int = 10) -> Tuple[List[NGOProfile], int]:
        query = self.db.query(NGOProfile)
        if search:
            query = query.filter(
                or_(
                    NGOProfile.org_name.ilike(f"%{search}%"),
                    NGOProfile.email.ilike(f"%{search}%"),
                    NGOProfile.reg_number.ilike(f"%{search}%")
                )
            )
        total = query.count()
        results = query.order_by(NGOProfile.created_at.desc()).offset((page - 1) * size).limit(size).all()
        return results, total

    def update_profile(self, profile: NGOProfile, data: NGOProfileUpdate) -> NGOProfile:
        update_dict = data.model_dump(exclude_unset=True)
        for key, val in update_dict.items():
            setattr(profile, key, val)
        self.db.commit()
        self.db.refresh(profile)
        return profile

    def delete_profile(self, profile: NGOProfile) -> None:
        self.db.delete(profile)
        self.db.commit()
