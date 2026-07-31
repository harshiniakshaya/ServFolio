from fastapi import APIRouter, Depends, Header
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.auth import RegisterRequest, LoginRequest, RefreshTokenRequest, VerifyTokenRequest
from app.services.auth_service import AuthService
from app.core.response import success_response

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/register")
def register(request: RegisterRequest, db: Session = Depends(get_db)):
    service = AuthService(db)
    user_data = service.register(request)
    return success_response(data=user_data.model_dump(mode="json"), message="User registered successfully", status_code=201)

@router.post("/login")
def login(request: LoginRequest, db: Session = Depends(get_db)):
    service = AuthService(db)
    token_response = service.login(request)
    return success_response(data=token_response.model_dump(mode="json"), message="Login successful")

@router.post("/refresh")
def refresh_token(request: RefreshTokenRequest, db: Session = Depends(get_db)):
    service = AuthService(db)
    new_token = service.refresh_access_token(request.refresh_token)
    return success_response(data=new_token, message="Token refreshed successfully")

@router.post("/verify-token")
def verify_token(request: VerifyTokenRequest, db: Session = Depends(get_db)):
    service = AuthService(db)
    payload = service.verify_token(request.token)
    return success_response(data=payload, message="Token is valid")

@router.get("/me/{user_id}")
def get_user_profile(user_id: str, db: Session = Depends(get_db)):
    service = AuthService(db)
    user = service.get_user_by_id(user_id)
    return success_response(data=user.model_dump(mode="json"), message="User retrieved successfully")

@router.post("/internal/create-account")
def internal_create_account(request: RegisterRequest, db: Session = Depends(get_db)):
    service = AuthService(db)
    user_data = service.register(request)
    return success_response(data=user_data.model_dump(mode="json"), message="Account created", status_code=201)
