import os
import uuid
import base64
from typing import Optional, Dict, Any, List
from sqlalchemy.orm import Session
from app.repositories.post_repository import PostRepository
from app.schemas.post import (
    CategoryCreate, CategoryResponse,
    CommunityPostCreate, CommunityPostUpdate, CommunityPostResponse,
    EventPostCreate, EventPostUpdate, EventPostResponse,
    VolunteerPostCreate, VolunteerPostUpdate, VolunteerPostResponse,
    EventRegistrationCreate, EventRegistrationResponse, EventRegistrationStatusUpdate,
    VolunteerSignupCreate, VolunteerSignupResponse, VolunteerSignupStatusUpdate,
    UserEventRegistrationSummary, UserVolunteerSignupSummary
)
from app.core.exceptions import CustomAppException
from app.config.settings import settings

PRESEEDED_CATEGORIES = [
    "Food Donation", "Community Meal", "Medical Camp", "Health Checkup Camp",
    "Blood Donation Camp", "Book Donation", "Book Fair", "Clothes Donation",
    "Educational Workshop", "Skill Development Program", "Volunteer Opportunity",
    "Animal Rescue", "Environmental Cleanup", "Tree Plantation", "Disaster Relief",
    "Fundraising Event", "Awareness Campaign", "Free Tuition", "Career Guidance",
    "Women Empowerment", "Child Welfare", "Senior Citizen Support", "Others"
]

class PostService:
    def __init__(self, db: Session):
        self.repo = PostRepository(db)

    def seed_categories_if_empty(self):
        existing = self.repo.list_categories()
        if not existing:
            for cat_name in PRESEEDED_CATEGORIES:
                self.repo.create_category(name=cat_name, description=f"Posts related to {cat_name}")
            print(f"[*] Pre-seeded {len(PRESEEDED_CATEGORIES)} post categories")

    # ── Categories ────────────────────────────────────────────────────────────

    def list_categories(self) -> List[Dict[str, Any]]:
        cats = self.repo.list_categories()
        return [CategoryResponse.model_validate(c).model_dump(mode="json") for c in cats]

    def create_category(self, data: CategoryCreate) -> CategoryResponse:
        existing = self.repo.get_category_by_name(data.name)
        if existing:
            raise CustomAppException(message="Category already exists", status_code=400)
        cat = self.repo.create_category(name=data.name, description=data.description)
        return CategoryResponse.model_validate(cat)

    # ── Image Handling ────────────────────────────────────────────────────────

    def save_base64_image(self, base64_str: str) -> str:
        try:
            if "," in base64_str:
                header, base64_data = base64_str.split(",", 1)
                ext = "png"
                if "jpeg" in header or "jpg" in header:
                    ext = "jpg"
                elif "webp" in header:
                    ext = "webp"
            else:
                base64_data = base64_str
                ext = "png"
            filename = f"img_{uuid.uuid4().hex}.{ext}"
            filepath = os.path.join(settings.UPLOAD_DIR, filename)
            with open(filepath, "wb") as f:
                f.write(base64.b64decode(base64_data))
            return f"/uploads/{filename}"
        except Exception as e:
            raise CustomAppException(message=f"Failed to process captured image: {str(e)}", status_code=400)

    def save_upload_file(self, file_bytes: bytes, filename: str) -> str:
        ext = filename.split(".")[-1] if "." in filename else "jpg"
        new_filename = f"upload_{uuid.uuid4().hex}.{ext}"
        filepath = os.path.join(settings.UPLOAD_DIR, new_filename)
        with open(filepath, "wb") as f:
            f.write(file_bytes)
        return f"/uploads/{new_filename}"

    # ── Community Posts ───────────────────────────────────────────────────────

    def create_community_post(self, data: CommunityPostCreate) -> CommunityPostResponse:
        category = self.repo.get_category_by_id(data.category_id)
        if not category:
            raise CustomAppException(message="Category not found", status_code=404)
        if data.image_url and data.image_url.startswith("data:image"):
            data.image_url = self.save_base64_image(data.image_url)
        post = self.repo.create_community_post(data, category_name=category.name)
        return CommunityPostResponse.model_validate(post)

    def get_community_post(self, post_id: str) -> CommunityPostResponse:
        post = self.repo.get_community_post(post_id)
        if not post:
            raise CustomAppException(message="Community post not found", status_code=404)
        return CommunityPostResponse.model_validate(post)

    def list_community_posts(self, user_id=None, category_id=None, search=None, sort_order="desc", page=1, size=10):
        posts, total = self.repo.list_community_posts(user_id=user_id, category_id=category_id, search=search, sort_order=sort_order, page=page, size=size)
        items = [CommunityPostResponse.model_validate(p).model_dump(mode="json") for p in posts]
        return {"items": items, "total": total, "page": page, "size": size, "pages": (total + size - 1) // size if size > 0 else 0}

    def update_community_post(self, post_id: str, data: CommunityPostUpdate) -> CommunityPostResponse:
        post = self.repo.get_community_post(post_id)
        if not post:
            raise CustomAppException(message="Community post not found", status_code=404)
        category_name = None
        if data.category_id:
            cat = self.repo.get_category_by_id(data.category_id)
            if not cat:
                raise CustomAppException(message="Category not found", status_code=404)
            category_name = cat.name
        if data.image_url and data.image_url.startswith("data:image"):
            data.image_url = self.save_base64_image(data.image_url)
        updated = self.repo.update_community_post(post, data, category_name=category_name)
        return CommunityPostResponse.model_validate(updated)

    def delete_community_post(self, post_id: str) -> None:
        post = self.repo.get_community_post(post_id)
        if not post:
            raise CustomAppException(message="Community post not found", status_code=404)
        self.repo.delete_community_post(post)

    # ── Event Posts ───────────────────────────────────────────────────────────

    def create_event_post(self, data: EventPostCreate) -> EventPostResponse:
        category = self.repo.get_category_by_id(data.category_id)
        if not category:
            raise CustomAppException(message="Category not found", status_code=404)
        if data.image_url and data.image_url.startswith("data:image"):
            data.image_url = self.save_base64_image(data.image_url)
        post = self.repo.create_event_post(data, category_name=category.name)
        return EventPostResponse.model_validate(post)

    def get_event_post(self, post_id: str) -> EventPostResponse:
        post = self.repo.get_event_post(post_id)
        if not post:
            raise CustomAppException(message="Event post not found", status_code=404)
        return EventPostResponse.model_validate(post)

    def list_event_posts(self, ngo_id=None, category_id=None, search=None, sort_order="desc", page=1, size=10):
        posts, total = self.repo.list_event_posts(ngo_id=ngo_id, category_id=category_id, search=search, sort_order=sort_order, page=page, size=size)
        items = [EventPostResponse.model_validate(p).model_dump(mode="json") for p in posts]
        return {"items": items, "total": total, "page": page, "size": size, "pages": (total + size - 1) // size if size > 0 else 0}

    def update_event_post(self, post_id: str, data: EventPostUpdate) -> EventPostResponse:
        post = self.repo.get_event_post(post_id)
        if not post:
            raise CustomAppException(message="Event post not found", status_code=404)
        category_name = None
        if data.category_id:
            cat = self.repo.get_category_by_id(data.category_id)
            if not cat:
                raise CustomAppException(message="Category not found", status_code=404)
            category_name = cat.name
        if data.image_url and data.image_url.startswith("data:image"):
            data.image_url = self.save_base64_image(data.image_url)
        updated = self.repo.update_event_post(post, data, category_name=category_name)
        return EventPostResponse.model_validate(updated)

    def delete_event_post(self, post_id: str) -> None:
        post = self.repo.get_event_post(post_id)
        if not post:
            raise CustomAppException(message="Event post not found", status_code=404)
        self.repo.delete_event_post(post)

    # ── Event Registrations ───────────────────────────────────────────────────

    def register_for_event(self, post_id: str, data: EventRegistrationCreate) -> EventRegistrationResponse:
        post = self.repo.get_event_post(post_id)
        if not post:
            raise CustomAppException(message="Event post not found", status_code=404)
        existing = self.repo.get_event_registration_by_user(post_id, data.user_id)
        if existing:
            raise CustomAppException(message="You have already registered for this event", status_code=409)
        reg = self.repo.create_event_registration(post_id, data.user_id, data.user_name, data.user_email)
        return EventRegistrationResponse.model_validate(reg)

    def withdraw_from_event(self, post_id: str, user_id: str) -> None:
        reg = self.repo.get_event_registration_by_user(post_id, user_id)
        if not reg:
            raise CustomAppException(message="Registration not found", status_code=404)
        self.repo.delete_event_registration(reg)

    def get_user_event_registration(self, post_id: str, user_id: str) -> Optional[EventRegistrationResponse]:
        reg = self.repo.get_event_registration_by_user(post_id, user_id)
        if not reg:
            return None
        return EventRegistrationResponse.model_validate(reg)

    def list_event_registrations(self, post_id: str) -> List[EventRegistrationResponse]:
        regs = self.repo.list_event_registrations(post_id)
        return [EventRegistrationResponse.model_validate(r) for r in regs]

    def update_event_registration_status(self, reg_id: str, status: str) -> EventRegistrationResponse:
        if status not in ("APPROVED", "REJECTED"):
            raise CustomAppException(message="Status must be APPROVED or REJECTED", status_code=400)
        reg = self.repo.update_event_registration_status(reg_id, status)
        if not reg:
            raise CustomAppException(message="Registration not found", status_code=404)
        return EventRegistrationResponse.model_validate(reg)

    def list_user_event_registrations(self, user_id: str) -> List[Dict[str, Any]]:
        regs = self.repo.list_user_event_registrations(user_id)
        result = []
        for reg in regs:
            post = self.repo.get_event_post(reg.event_post_id)
            if post:
                result.append({
                    "registration_id": reg.id,
                    "post_id": post.id,
                    "post_title": post.title,
                    "post_date": post.date,
                    "post_venue": post.venue,
                    "ngo_name": post.ngo_name,
                    "image_url": post.image_url,
                    "status": reg.status,
                    "registered_at": reg.created_at.isoformat()
                })
        return result

    # ── Volunteer Posts ───────────────────────────────────────────────────────

    def create_volunteer_post(self, data: VolunteerPostCreate) -> VolunteerPostResponse:
        if data.image_url and data.image_url.startswith("data:image"):
            data.image_url = self.save_base64_image(data.image_url)
        post = self.repo.create_volunteer_post(data)
        return VolunteerPostResponse.model_validate(post)

    def get_volunteer_post(self, post_id: str) -> VolunteerPostResponse:
        post = self.repo.get_volunteer_post(post_id)
        if not post:
            raise CustomAppException(message="Volunteer post not found", status_code=404)
        return VolunteerPostResponse.model_validate(post)

    def list_volunteer_posts(self, ngo_id=None, search=None, sort_order="desc", page=1, size=10):
        posts, total = self.repo.list_volunteer_posts(ngo_id=ngo_id, search=search, sort_order=sort_order, page=page, size=size)
        items = [VolunteerPostResponse.model_validate(p).model_dump(mode="json") for p in posts]
        return {"items": items, "total": total, "page": page, "size": size, "pages": (total + size - 1) // size if size > 0 else 0}

    def update_volunteer_post(self, post_id: str, data: VolunteerPostUpdate) -> VolunteerPostResponse:
        post = self.repo.get_volunteer_post(post_id)
        if not post:
            raise CustomAppException(message="Volunteer post not found", status_code=404)
        if data.image_url and data.image_url.startswith("data:image"):
            data.image_url = self.save_base64_image(data.image_url)
        updated = self.repo.update_volunteer_post(post, data)
        return VolunteerPostResponse.model_validate(updated)

    def delete_volunteer_post(self, post_id: str) -> None:
        post = self.repo.get_volunteer_post(post_id)
        if not post:
            raise CustomAppException(message="Volunteer post not found", status_code=404)
        self.repo.delete_volunteer_post(post)

    # ── Volunteer Signups ─────────────────────────────────────────────────────

    def signup_for_volunteer(self, post_id: str, data: VolunteerSignupCreate) -> VolunteerSignupResponse:
        post = self.repo.get_volunteer_post(post_id)
        if not post:
            raise CustomAppException(message="Volunteer post not found", status_code=404)
        existing = self.repo.get_volunteer_signup_by_user(post_id, data.user_id)
        if existing:
            raise CustomAppException(message="You have already signed up for this volunteer drive", status_code=409)
        signup = self.repo.create_volunteer_signup(post_id, data.user_id, data.user_name, data.user_email)
        return VolunteerSignupResponse.model_validate(signup)

    def withdraw_volunteer_signup(self, post_id: str, user_id: str) -> None:
        signup = self.repo.get_volunteer_signup_by_user(post_id, user_id)
        if not signup:
            raise CustomAppException(message="Signup not found", status_code=404)
        self.repo.delete_volunteer_signup(signup)

    def get_user_volunteer_signup(self, post_id: str, user_id: str) -> Optional[VolunteerSignupResponse]:
        signup = self.repo.get_volunteer_signup_by_user(post_id, user_id)
        if not signup:
            return None
        return VolunteerSignupResponse.model_validate(signup)

    def list_volunteer_signups(self, post_id: str) -> List[VolunteerSignupResponse]:
        signups = self.repo.list_volunteer_signups(post_id)
        return [VolunteerSignupResponse.model_validate(s) for s in signups]

    def update_volunteer_signup_status(self, signup_id: str, status: str) -> VolunteerSignupResponse:
        if status not in ("APPROVED", "REJECTED"):
            raise CustomAppException(message="Status must be APPROVED or REJECTED", status_code=400)
        signup = self.repo.update_volunteer_signup_status(signup_id, status)
        if not signup:
            raise CustomAppException(message="Signup not found", status_code=404)
        return VolunteerSignupResponse.model_validate(signup)

    def list_user_volunteer_signups(self, user_id: str) -> List[Dict[str, Any]]:
        signups = self.repo.list_user_volunteer_signups(user_id)
        result = []
        for signup in signups:
            post = self.repo.get_volunteer_post(signup.volunteer_post_id)
            if post:
                result.append({
                    "signup_id": signup.id,
                    "post_id": post.id,
                    "post_title": post.title,
                    "post_date": post.date,
                    "post_location": post.location,
                    "ngo_name": post.ngo_name,
                    "image_url": post.image_url,
                    "status": signup.status,
                    "signed_up_at": signup.created_at.isoformat()
                })
        return result
