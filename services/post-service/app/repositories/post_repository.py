from typing import Optional, List, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, asc
from app.models.post import (
    Category, CommunityPost, EventPost, VolunteerPost,
    EventRegistration, VolunteerSignup
)
from app.schemas.post import (
    CategoryCreate, CommunityPostCreate, CommunityPostUpdate,
    EventPostCreate, EventPostUpdate, VolunteerPostCreate, VolunteerPostUpdate
)


class PostRepository:
    def __init__(self, db: Session):
        self.db = db

    # ── Categories ────────────────────────────────────────────────────────────

    def create_category(self, name: str, description: Optional[str] = None) -> Category:
        slug = name.lower().replace(" ", "-").replace("/", "-")
        cat = Category(name=name, slug=slug, description=description)
        self.db.add(cat)
        self.db.commit()
        self.db.refresh(cat)
        return cat

    def get_category_by_id(self, cat_id: str) -> Optional[Category]:
        return self.db.query(Category).filter(Category.id == cat_id).first()

    def get_category_by_name(self, name: str) -> Optional[Category]:
        return self.db.query(Category).filter(Category.name.ilike(name.strip())).first()

    def list_categories(self) -> List[Category]:
        return self.db.query(Category).order_by(Category.name.asc()).all()

    # ── Community Posts ───────────────────────────────────────────────────────

    def create_community_post(self, data: CommunityPostCreate, category_name: Optional[str] = None) -> CommunityPost:
        post = CommunityPost(**data.model_dump(), category_name=category_name)
        self.db.add(post)
        self.db.commit()
        self.db.refresh(post)
        return post

    def get_community_post(self, post_id: str) -> Optional[CommunityPost]:
        return self.db.query(CommunityPost).filter(CommunityPost.id == post_id).first()

    def list_community_posts(
        self,
        user_id: Optional[str] = None,
        category_id: Optional[str] = None,
        search: Optional[str] = None,
        sort_order: str = "desc",
        page: int = 1,
        size: int = 10
    ) -> Tuple[List[CommunityPost], int]:
        query = self.db.query(CommunityPost)
        if user_id:
            query = query.filter(CommunityPost.user_id == user_id)
        if category_id:
            query = query.filter(CommunityPost.category_id == category_id)
        if search:
            query = query.filter(
                or_(CommunityPost.title.ilike(f"%{search}%"), CommunityPost.description.ilike(f"%{search}%"))
            )
        order_clause = desc(CommunityPost.created_at) if sort_order == "desc" else asc(CommunityPost.created_at)
        total = query.count()
        results = query.order_by(order_clause).offset((page - 1) * size).limit(size).all()
        return results, total

    def update_community_post(self, post: CommunityPost, data: CommunityPostUpdate, category_name: Optional[str] = None) -> CommunityPost:
        update_dict = data.model_dump(exclude_unset=True)
        if category_name:
            update_dict["category_name"] = category_name
        for k, v in update_dict.items():
            setattr(post, k, v)
        self.db.commit()
        self.db.refresh(post)
        return post

    def delete_community_post(self, post: CommunityPost) -> None:
        self.db.delete(post)
        self.db.commit()

    # ── Event Posts ───────────────────────────────────────────────────────────

    def create_event_post(self, data: EventPostCreate, category_name: Optional[str] = None) -> EventPost:
        post = EventPost(**data.model_dump(), category_name=category_name)
        self.db.add(post)
        self.db.commit()
        self.db.refresh(post)
        return post

    def get_event_post(self, post_id: str) -> Optional[EventPost]:
        return self.db.query(EventPost).filter(EventPost.id == post_id).first()

    def list_event_posts(
        self,
        ngo_id: Optional[str] = None,
        category_id: Optional[str] = None,
        search: Optional[str] = None,
        sort_order: str = "desc",
        page: int = 1,
        size: int = 10
    ) -> Tuple[List[EventPost], int]:
        query = self.db.query(EventPost)
        if ngo_id:
            query = query.filter(EventPost.ngo_id == ngo_id)
        if category_id:
            query = query.filter(EventPost.category_id == category_id)
        if search:
            query = query.filter(
                or_(EventPost.title.ilike(f"%{search}%"), EventPost.description.ilike(f"%{search}%"), EventPost.venue.ilike(f"%{search}%"))
            )
        order_clause = desc(EventPost.created_at) if sort_order == "desc" else asc(EventPost.created_at)
        total = query.count()
        results = query.order_by(order_clause).offset((page - 1) * size).limit(size).all()
        return results, total

    def update_event_post(self, post: EventPost, data: EventPostUpdate, category_name: Optional[str] = None) -> EventPost:
        update_dict = data.model_dump(exclude_unset=True)
        if category_name:
            update_dict["category_name"] = category_name
        for k, v in update_dict.items():
            setattr(post, k, v)
        self.db.commit()
        self.db.refresh(post)
        return post

    def delete_event_post(self, post: EventPost) -> None:
        self.db.delete(post)
        self.db.commit()

    # ── Event Registrations ───────────────────────────────────────────────────

    def get_event_registration_by_user(self, event_post_id: str, user_id: str) -> Optional[EventRegistration]:
        return (
            self.db.query(EventRegistration)
            .filter(EventRegistration.event_post_id == event_post_id, EventRegistration.user_id == user_id)
            .first()
        )

    def create_event_registration(self, event_post_id: str, user_id: str, user_name: Optional[str], user_email: Optional[str]) -> EventRegistration:
        reg = EventRegistration(
            event_post_id=event_post_id,
            user_id=user_id,
            user_name=user_name,
            user_email=user_email,
            status="PENDING"
        )
        self.db.add(reg)
        self.db.commit()
        self.db.refresh(reg)
        return reg

    def list_event_registrations(self, event_post_id: str) -> List[EventRegistration]:
        return (
            self.db.query(EventRegistration)
            .filter(EventRegistration.event_post_id == event_post_id)
            .order_by(desc(EventRegistration.created_at))
            .all()
        )

    def get_event_registration(self, reg_id: str) -> Optional[EventRegistration]:
        return self.db.query(EventRegistration).filter(EventRegistration.id == reg_id).first()

    def update_event_registration_status(self, reg_id: str, status: str) -> Optional[EventRegistration]:
        reg = self.get_event_registration(reg_id)
        if reg:
            old_status = reg.status
            reg.status = status
            self.db.commit()
            self.db.refresh(reg)
            # Update registered_count on the post: increment on APPROVED, decrement if was APPROVED and now REJECTED
            post = self.get_event_post(reg.event_post_id)
            if post:
                if status == "APPROVED" and old_status != "APPROVED":
                    post.registered_count = (post.registered_count or 0) + 1
                elif old_status == "APPROVED" and status != "APPROVED":
                    post.registered_count = max(0, (post.registered_count or 0) - 1)
                self.db.commit()
        return reg

    def delete_event_registration(self, reg: EventRegistration) -> None:
        # If was APPROVED, decrement the count
        post = self.get_event_post(reg.event_post_id)
        if post and reg.status == "APPROVED":
            post.registered_count = max(0, (post.registered_count or 0) - 1)
            self.db.commit()
        self.db.delete(reg)
        self.db.commit()

    def list_user_event_registrations(self, user_id: str) -> List[EventRegistration]:
        return (
            self.db.query(EventRegistration)
            .filter(EventRegistration.user_id == user_id)
            .order_by(desc(EventRegistration.created_at))
            .all()
        )

    # ── Volunteer Posts ───────────────────────────────────────────────────────

    def create_volunteer_post(self, data: VolunteerPostCreate) -> VolunteerPost:
        post = VolunteerPost(**data.model_dump())
        self.db.add(post)
        self.db.commit()
        self.db.refresh(post)
        return post

    def get_volunteer_post(self, post_id: str) -> Optional[VolunteerPost]:
        return self.db.query(VolunteerPost).filter(VolunteerPost.id == post_id).first()

    def list_volunteer_posts(
        self,
        ngo_id: Optional[str] = None,
        search: Optional[str] = None,
        sort_order: str = "desc",
        page: int = 1,
        size: int = 10
    ) -> Tuple[List[VolunteerPost], int]:
        query = self.db.query(VolunteerPost)
        if ngo_id:
            query = query.filter(VolunteerPost.ngo_id == ngo_id)
        if search:
            query = query.filter(
                or_(VolunteerPost.title.ilike(f"%{search}%"), VolunteerPost.description.ilike(f"%{search}%"),
                    VolunteerPost.skills_required.ilike(f"%{search}%"), VolunteerPost.location.ilike(f"%{search}%"))
            )
        order_clause = desc(VolunteerPost.created_at) if sort_order == "desc" else asc(VolunteerPost.created_at)
        total = query.count()
        results = query.order_by(order_clause).offset((page - 1) * size).limit(size).all()
        return results, total

    def update_volunteer_post(self, post: VolunteerPost, data: VolunteerPostUpdate) -> VolunteerPost:
        update_dict = data.model_dump(exclude_unset=True)
        for k, v in update_dict.items():
            setattr(post, k, v)
        self.db.commit()
        self.db.refresh(post)
        return post

    def delete_volunteer_post(self, post: VolunteerPost) -> None:
        self.db.delete(post)
        self.db.commit()

    # ── Volunteer Signups ─────────────────────────────────────────────────────

    def get_volunteer_signup_by_user(self, volunteer_post_id: str, user_id: str) -> Optional[VolunteerSignup]:
        return (
            self.db.query(VolunteerSignup)
            .filter(VolunteerSignup.volunteer_post_id == volunteer_post_id, VolunteerSignup.user_id == user_id)
            .first()
        )

    def create_volunteer_signup(self, volunteer_post_id: str, user_id: str, user_name: Optional[str], user_email: Optional[str]) -> VolunteerSignup:
        signup = VolunteerSignup(
            volunteer_post_id=volunteer_post_id,
            user_id=user_id,
            user_name=user_name,
            user_email=user_email,
            status="PENDING"
        )
        self.db.add(signup)
        self.db.commit()
        self.db.refresh(signup)
        return signup

    def list_volunteer_signups(self, volunteer_post_id: str) -> List[VolunteerSignup]:
        return (
            self.db.query(VolunteerSignup)
            .filter(VolunteerSignup.volunteer_post_id == volunteer_post_id)
            .order_by(desc(VolunteerSignup.created_at))
            .all()
        )

    def get_volunteer_signup(self, signup_id: str) -> Optional[VolunteerSignup]:
        return self.db.query(VolunteerSignup).filter(VolunteerSignup.id == signup_id).first()

    def update_volunteer_signup_status(self, signup_id: str, status: str) -> Optional[VolunteerSignup]:
        signup = self.get_volunteer_signup(signup_id)
        if signup:
            old_status = signup.status
            signup.status = status
            self.db.commit()
            self.db.refresh(signup)
            post = self.get_volunteer_post(signup.volunteer_post_id)
            if post:
                if status == "APPROVED" and old_status != "APPROVED":
                    post.registered_count = (post.registered_count or 0) + 1
                elif old_status == "APPROVED" and status != "APPROVED":
                    post.registered_count = max(0, (post.registered_count or 0) - 1)
                self.db.commit()
        return signup

    def delete_volunteer_signup(self, signup: VolunteerSignup) -> None:
        post = self.get_volunteer_post(signup.volunteer_post_id)
        if post and signup.status == "APPROVED":
            post.registered_count = max(0, (post.registered_count or 0) - 1)
            self.db.commit()
        self.db.delete(signup)
        self.db.commit()

    def list_user_volunteer_signups(self, user_id: str) -> List[VolunteerSignup]:
        return (
            self.db.query(VolunteerSignup)
            .filter(VolunteerSignup.user_id == user_id)
            .order_by(desc(VolunteerSignup.created_at))
            .all()
        )
