from typing import Dict, Any
from sqlalchemy.orm import Session
from app.repositories.auth_repository import AuthRepository
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token, decode_token
from app.core.exceptions import CustomAppException
from app.schemas.auth import RegisterRequest, LoginRequest, TokenResponse, UserAuthResponse

class AuthService:
    """
    Service layer handling business rules for authentication, token generation, and account creation.
    """
    def __init__(self, db: Session):
        self.repo = AuthRepository(db)

    def register(self, request: RegisterRequest) -> UserAuthResponse:
        existing = self.repo.get_by_email(request.email)
        if existing:
            raise CustomAppException(message="User with this email already exists", status_code=400)

        hashed_pwd = hash_password(request.password)
        user = self.repo.create(
            email=request.email,
            hashed_password=hashed_pwd,
            role=request.role
        )
        return UserAuthResponse.model_validate(user)

    def login(self, request: LoginRequest) -> TokenResponse:
        user = self.repo.get_by_email(request.email)
        if not user or not verify_password(request.password, user.hashed_password):
            raise CustomAppException(message="Invalid email or password", status_code=401)

        if not user.is_active:
            raise CustomAppException(message="Account is disabled", status_code=403)

        payload = {"sub": user.id, "email": user.email, "role": user.role}
        access_token = create_access_token(data=payload)
        refresh_token = create_refresh_token(data=payload)

        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="bearer",
            user=UserAuthResponse.model_validate(user)
        )

    def refresh_access_token(self, refresh_token: str) -> Dict[str, str]:
        payload = decode_token(refresh_token)
        if not payload or payload.get("type") != "refresh":
            raise CustomAppException(message="Invalid or expired refresh token", status_code=401)

        user_id = payload.get("sub")
        user = self.repo.get_by_id(user_id)
        if not user or not user.is_active:
            raise CustomAppException(message="User not found or inactive", status_code=401)

        new_payload = {"sub": user.id, "email": user.email, "role": user.role}
        new_access_token = create_access_token(data=new_payload)

        return {
            "access_token": new_access_token,
            "token_type": "bearer"
        }

    def verify_token(self, token: str) -> Dict[str, Any]:
        payload = decode_token(token)
        if not payload:
            raise CustomAppException(message="Invalid or expired token", status_code=401)

        user = self.repo.get_by_id(payload.get("sub"))
        if not user or not user.is_active:
            raise CustomAppException(message="User inactive or removed", status_code=401)

        return {
            "valid": True,
            "user_id": user.id,
            "email": user.email,
            "role": user.role
        }

    def get_user_by_id(self, user_id: str) -> UserAuthResponse:
        user = self.repo.get_by_id(user_id)
        if not user:
            raise CustomAppException(message="User not found", status_code=404)
        return UserAuthResponse.model_validate(user)
