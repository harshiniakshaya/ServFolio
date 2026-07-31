from sqlalchemy import Column, String, Text, Float, Integer, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from app.models.base import BaseModel, get_utc_now

class Category(BaseModel):
    __tablename__ = "categories"

    name = Column(String(100), unique=True, index=True, nullable=False)
    slug = Column(String(100), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)

class CommunityPost(BaseModel):
    __tablename__ = "community_posts"

    user_id = Column(String(36), index=True, nullable=False)
    user_name = Column(String(255), nullable=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    category_id = Column(String(36), ForeignKey("categories.id"), nullable=False)
    category_name = Column(String(100), nullable=True)
    image_url = Column(String(500), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    status = Column(String(50), default="ACTIVE", nullable=False)

    category = relationship("Category")

class EventPost(BaseModel):
    __tablename__ = "event_posts"

    ngo_id = Column(String(36), index=True, nullable=False)
    ngo_name = Column(String(255), nullable=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    category_id = Column(String(36), ForeignKey("categories.id"), nullable=False)
    category_name = Column(String(100), nullable=True)
    date = Column(String(50), nullable=False)
    time = Column(String(50), nullable=False)
    venue = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    image_url = Column(String(500), nullable=True)
    max_participants = Column(Integer, nullable=True)  # None = No capacity limit
    registered_count = Column(Integer, default=0, nullable=False)  # Approved registrations
    status = Column(String(50), default="ACTIVE", nullable=False)

    category = relationship("Category")
    registrations = relationship("EventRegistration", back_populates="event_post", cascade="all, delete-orphan")

class VolunteerPost(BaseModel):
    __tablename__ = "volunteer_posts"

    ngo_id = Column(String(36), index=True, nullable=False)
    ngo_name = Column(String(255), nullable=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    num_volunteers = Column(Integer, default=5, nullable=False)      # Needed
    registered_count = Column(Integer, default=0, nullable=False)    # Approved signups
    skills_required = Column(String(255), nullable=False)
    date = Column(String(50), nullable=False)
    time = Column(String(50), nullable=False)
    location = Column(String(255), nullable=False)
    image_url = Column(String(500), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    status = Column(String(50), default="OPEN", nullable=False)

    signups = relationship("VolunteerSignup", back_populates="volunteer_post", cascade="all, delete-orphan")


# ── Registration / Signup Tracking Models ──────────────────────────────────────

class EventRegistration(BaseModel):
    """Tracks individual user registrations for NGO events.
    Status lifecycle: PENDING → APPROVED | REJECTED
    """
    __tablename__ = "event_registrations"

    event_post_id = Column(String(36), ForeignKey("event_posts.id", ondelete="CASCADE"), index=True, nullable=False)
    user_id = Column(String(36), index=True, nullable=False)
    user_name = Column(String(255), nullable=True)
    user_email = Column(String(255), nullable=True)
    # PENDING | APPROVED | REJECTED
    status = Column(String(20), default="PENDING", nullable=False, index=True)

    event_post = relationship("EventPost", back_populates="registrations")


class VolunteerSignup(BaseModel):
    """Tracks individual user signups for NGO volunteer drives.
    Status lifecycle: PENDING → APPROVED | REJECTED
    """
    __tablename__ = "volunteer_signups"

    volunteer_post_id = Column(String(36), ForeignKey("volunteer_posts.id", ondelete="CASCADE"), index=True, nullable=False)
    user_id = Column(String(36), index=True, nullable=False)
    user_name = Column(String(255), nullable=True)
    user_email = Column(String(255), nullable=True)
    # PENDING | APPROVED | REJECTED
    status = Column(String(20), default="PENDING", nullable=False, index=True)

    volunteer_post = relationship("VolunteerPost", back_populates="signups")
