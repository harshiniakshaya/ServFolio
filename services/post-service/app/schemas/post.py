from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field

class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None

class CategoryResponse(BaseModel):
    id: str
    name: str
    slug: str
    description: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# Community Posts
class CommunityPostCreate(BaseModel):
    user_id: str
    user_name: Optional[str] = "Community Member"
    title: str
    description: str
    category_id: str
    image_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class CommunityPostUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[str] = None
    image_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: Optional[str] = None

class CommunityPostResponse(BaseModel):
    id: str
    user_id: str
    user_name: Optional[str] = None
    title: str
    description: str
    category_id: str
    category_name: Optional[str] = None
    image_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Event Posts
class EventPostCreate(BaseModel):
    ngo_id: str
    ngo_name: Optional[str] = "Registered NGO"
    title: str
    description: str
    category_id: str
    date: str
    time: str
    venue: str
    max_participants: Optional[int] = None
    registered_count: Optional[int] = 0
    image_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class EventPostUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    venue: Optional[str] = None
    max_participants: Optional[int] = None
    registered_count: Optional[int] = None
    image_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: Optional[str] = None

class EventPostResponse(BaseModel):
    id: str
    ngo_id: str
    ngo_name: Optional[str] = None
    title: str
    description: str
    category_id: str
    category_name: Optional[str] = None
    date: str
    time: str
    venue: str
    max_participants: Optional[int] = None
    registered_count: int = 0
    image_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Volunteer Posts
class VolunteerPostCreate(BaseModel):
    ngo_id: str
    ngo_name: Optional[str] = "Registered NGO"
    title: str
    description: str
    num_volunteers: int = 5
    registered_count: Optional[int] = 0
    skills_required: str
    date: str
    time: str
    location: str
    image_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class VolunteerPostUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    num_volunteers: Optional[int] = None
    registered_count: Optional[int] = None
    skills_required: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    location: Optional[str] = None
    image_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: Optional[str] = None

class VolunteerPostResponse(BaseModel):
    id: str
    ngo_id: str
    ngo_name: Optional[str] = None
    title: str
    description: str
    num_volunteers: int
    registered_count: int = 0
    skills_required: str
    date: str
    time: str
    location: str
    image_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# ── Event Registration Schemas ────────────────────────────────────────────────

class EventRegistrationCreate(BaseModel):
    user_id: str
    user_name: Optional[str] = None
    user_email: Optional[str] = None

class EventRegistrationStatusUpdate(BaseModel):
    status: str  # "APPROVED" | "REJECTED"

class EventRegistrationResponse(BaseModel):
    id: str
    event_post_id: str
    user_id: str
    user_name: Optional[str] = None
    user_email: Optional[str] = None
    status: str  # PENDING | APPROVED | REJECTED
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# ── Volunteer Signup Schemas ──────────────────────────────────────────────────

class VolunteerSignupCreate(BaseModel):
    user_id: str
    user_name: Optional[str] = None
    user_email: Optional[str] = None

class VolunteerSignupStatusUpdate(BaseModel):
    status: str  # "APPROVED" | "REJECTED"

class VolunteerSignupResponse(BaseModel):
    id: str
    volunteer_post_id: str
    user_id: str
    user_name: Optional[str] = None
    user_email: Optional[str] = None
    status: str  # PENDING | APPROVED | REJECTED
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# ── User's Own Registration Summary ──────────────────────────────────────────

class UserEventRegistrationSummary(BaseModel):
    """Returned when a user queries their own event registrations"""
    registration_id: str
    post_id: str
    post_title: str
    post_date: str
    post_venue: str
    ngo_name: Optional[str] = None
    status: str  # PENDING | APPROVED | REJECTED

class UserVolunteerSignupSummary(BaseModel):
    """Returned when a user queries their own volunteer signups"""
    signup_id: str
    post_id: str
    post_title: str
    post_date: str
    post_location: str
    ngo_name: Optional[str] = None
    status: str  # PENDING | APPROVED | REJECTED
