from typing import Optional
from fastapi import APIRouter, Depends, Query, File, UploadFile
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.post import (
    CategoryCreate,
    CommunityPostCreate, CommunityPostUpdate,
    EventPostCreate, EventPostUpdate,
    VolunteerPostCreate, VolunteerPostUpdate,
    EventRegistrationCreate, EventRegistrationStatusUpdate,
    VolunteerSignupCreate, VolunteerSignupStatusUpdate
)
from app.services.post_service import PostService
from app.core.response import success_response

router = APIRouter(prefix="/api/posts", tags=["Posts"])

# ── Categories ─────────────────────────────────────────────────────────────────

@router.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    service = PostService(db)
    return success_response(data=service.list_categories(), message="Categories retrieved")

@router.post("/categories")
def create_category(request: CategoryCreate, db: Session = Depends(get_db)):
    service = PostService(db)
    res = service.create_category(request)
    return success_response(data=res.model_dump(mode="json"), message="Category created", status_code=201)

# ── File Upload ────────────────────────────────────────────────────────────────

@router.post("/upload-image")
async def upload_image(file: UploadFile = File(...), db: Session = Depends(get_db)):
    service = PostService(db)
    content = await file.read()
    image_url = service.save_upload_file(content, file.filename)
    return success_response(data={"image_url": image_url}, message="Image uploaded successfully")

# ── Community Posts ────────────────────────────────────────────────────────────

@router.post("/community")
def create_community_post(request: CommunityPostCreate, db: Session = Depends(get_db)):
    service = PostService(db)
    res = service.create_community_post(request)
    return success_response(data=res.model_dump(mode="json"), message="Community post created", status_code=201)

@router.get("/community")
def list_community_posts(
    user_id: Optional[str] = Query(None),
    category_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    sort: str = Query("desc", enum=["asc", "desc"]),
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db)
):
    service = PostService(db)
    res = service.list_community_posts(user_id=user_id, category_id=category_id, search=search, sort_order=sort, page=page, size=size)
    return success_response(data=res, message="Community posts retrieved")

@router.get("/community/{post_id}")
def get_community_post(post_id: str, db: Session = Depends(get_db)):
    service = PostService(db)
    res = service.get_community_post(post_id)
    return success_response(data=res.model_dump(mode="json"), message="Community post details retrieved")

@router.put("/community/{post_id}")
def update_community_post(post_id: str, request: CommunityPostUpdate, db: Session = Depends(get_db)):
    service = PostService(db)
    res = service.update_community_post(post_id, request)
    return success_response(data=res.model_dump(mode="json"), message="Community post updated")

@router.delete("/community/{post_id}")
def delete_community_post(post_id: str, db: Session = Depends(get_db)):
    service = PostService(db)
    service.delete_community_post(post_id)
    return success_response(message="Community post deleted successfully")

# ── Event Posts ────────────────────────────────────────────────────────────────

@router.post("/events")
def create_event_post(request: EventPostCreate, db: Session = Depends(get_db)):
    service = PostService(db)
    res = service.create_event_post(request)
    return success_response(data=res.model_dump(mode="json"), message="NGO Event post created", status_code=201)

@router.get("/events")
def list_event_posts(
    ngo_id: Optional[str] = Query(None),
    category_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    sort: str = Query("desc", enum=["asc", "desc"]),
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db)
):
    service = PostService(db)
    res = service.list_event_posts(ngo_id=ngo_id, category_id=category_id, search=search, sort_order=sort, page=page, size=size)
    return success_response(data=res, message="NGO Event posts retrieved")

# ── Static Event Routes (must come BEFORE /{post_id} dynamic routes) ──────────

@router.get("/events/my-registrations")
def get_user_event_registrations(user_id: str = Query(...), db: Session = Depends(get_db)):
    service = PostService(db)
    result = service.list_user_event_registrations(user_id)
    return success_response(data=result, message="Your event registrations retrieved")

@router.patch("/events/registrations/{reg_id}/status")
def update_event_registration_status(reg_id: str, request: EventRegistrationStatusUpdate, db: Session = Depends(get_db)):
    service = PostService(db)
    res = service.update_event_registration_status(reg_id, request.status)
    return success_response(data=res.model_dump(mode="json"), message=f"Registration {request.status.lower()}")

# ── Dynamic Event Routes /{post_id} ───────────────────────────────────────────

@router.get("/events/{post_id}")
def get_event_post(post_id: str, db: Session = Depends(get_db)):
    service = PostService(db)
    res = service.get_event_post(post_id)
    return success_response(data=res.model_dump(mode="json"), message="NGO Event post details retrieved")

@router.put("/events/{post_id}")
def update_event_post(post_id: str, request: EventPostUpdate, db: Session = Depends(get_db)):
    service = PostService(db)
    res = service.update_event_post(post_id, request)
    return success_response(data=res.model_dump(mode="json"), message="NGO Event post updated")

@router.delete("/events/{post_id}")
def delete_event_post(post_id: str, db: Session = Depends(get_db)):
    service = PostService(db)
    service.delete_event_post(post_id)
    return success_response(message="NGO Event post deleted successfully")

# ── Event Registrations ────────────────────────────────────────────────────────

@router.post("/events/{post_id}/register")
def register_for_event(post_id: str, request: EventRegistrationCreate, db: Session = Depends(get_db)):
    service = PostService(db)
    res = service.register_for_event(post_id, request)
    return success_response(data=res.model_dump(mode="json"), message="Registration submitted — pending NGO confirmation", status_code=201)

@router.delete("/events/{post_id}/unregister")
def withdraw_from_event(post_id: str, user_id: str = Query(...), db: Session = Depends(get_db)):
    service = PostService(db)
    service.withdraw_from_event(post_id, user_id)
    return success_response(message="Withdrawn from event successfully")

@router.get("/events/{post_id}/registration-status")
def get_user_event_registration_status(post_id: str, user_id: str = Query(...), db: Session = Depends(get_db)):
    service = PostService(db)
    reg = service.get_user_event_registration(post_id, user_id)
    if reg:
        return success_response(data=reg.model_dump(mode="json"), message="Registration found")
    return success_response(data=None, message="Not registered")

@router.get("/events/{post_id}/registrations")
def list_event_registrations(post_id: str, db: Session = Depends(get_db)):
    service = PostService(db)
    regs = service.list_event_registrations(post_id)
    return success_response(data=[r.model_dump(mode="json") for r in regs], message="Registrations retrieved")

# ── Volunteer Posts ────────────────────────────────────────────────────────────

@router.post("/volunteers")
def create_volunteer_post(request: VolunteerPostCreate, db: Session = Depends(get_db)):
    service = PostService(db)
    res = service.create_volunteer_post(request)
    return success_response(data=res.model_dump(mode="json"), message="Volunteer post created", status_code=201)

@router.get("/volunteers")
def list_volunteer_posts(
    ngo_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    sort: str = Query("desc", enum=["asc", "desc"]),
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db)
):
    service = PostService(db)
    res = service.list_volunteer_posts(ngo_id=ngo_id, search=search, sort_order=sort, page=page, size=size)
    return success_response(data=res, message="Volunteer posts retrieved")

# ── Static Volunteer Routes (must come BEFORE /{post_id} dynamic routes) ──────

@router.get("/volunteers/my-signups")
def get_user_volunteer_signups(user_id: str = Query(...), db: Session = Depends(get_db)):
    service = PostService(db)
    result = service.list_user_volunteer_signups(user_id)
    return success_response(data=result, message="Your volunteer signups retrieved")

@router.patch("/volunteers/signups/{signup_id}/status")
def update_volunteer_signup_status(signup_id: str, request: VolunteerSignupStatusUpdate, db: Session = Depends(get_db)):
    service = PostService(db)
    res = service.update_volunteer_signup_status(signup_id, request.status)
    return success_response(data=res.model_dump(mode="json"), message=f"Signup {request.status.lower()}")

# ── Dynamic Volunteer Routes /{post_id} ───────────────────────────────────────

@router.get("/volunteers/{post_id}")
def get_volunteer_post(post_id: str, db: Session = Depends(get_db)):
    service = PostService(db)
    res = service.get_volunteer_post(post_id)
    return success_response(data=res.model_dump(mode="json"), message="Volunteer post details retrieved")

@router.put("/volunteers/{post_id}")
def update_volunteer_post(post_id: str, request: VolunteerPostUpdate, db: Session = Depends(get_db)):
    service = PostService(db)
    res = service.update_volunteer_post(post_id, request)
    return success_response(data=res.model_dump(mode="json"), message="Volunteer post updated")

@router.delete("/volunteers/{post_id}")
def delete_volunteer_post(post_id: str, db: Session = Depends(get_db)):
    service = PostService(db)
    service.delete_volunteer_post(post_id)
    return success_response(message="Volunteer post deleted successfully")

# ── Volunteer Signups ──────────────────────────────────────────────────────────

@router.post("/volunteers/{post_id}/signup")
def signup_for_volunteer(post_id: str, request: VolunteerSignupCreate, db: Session = Depends(get_db)):
    service = PostService(db)
    res = service.signup_for_volunteer(post_id, request)
    return success_response(data=res.model_dump(mode="json"), message="Signup submitted — pending NGO confirmation", status_code=201)

@router.delete("/volunteers/{post_id}/withdraw")
def withdraw_volunteer_signup(post_id: str, user_id: str = Query(...), db: Session = Depends(get_db)):
    service = PostService(db)
    service.withdraw_volunteer_signup(post_id, user_id)
    return success_response(message="Withdrawn from volunteer drive successfully")

@router.get("/volunteers/{post_id}/signup-status")
def get_user_volunteer_signup_status(post_id: str, user_id: str = Query(...), db: Session = Depends(get_db)):
    service = PostService(db)
    signup = service.get_user_volunteer_signup(post_id, user_id)
    if signup:
        return success_response(data=signup.model_dump(mode="json"), message="Signup found")
    return success_response(data=None, message="Not signed up")

@router.get("/volunteers/{post_id}/signups")
def list_volunteer_signups(post_id: str, db: Session = Depends(get_db)):
    service = PostService(db)
    signups = service.list_volunteer_signups(post_id)
    return success_response(data=[s.model_dump(mode="json") for s in signups], message="Signups retrieved")

