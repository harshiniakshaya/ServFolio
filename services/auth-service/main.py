import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.settings import settings
from app.database.session import engine, Base, SessionLocal
from app.core.exceptions import setup_exception_handlers
from app.api.v1.auth import router as auth_router
from app.repositories.auth_repository import AuthRepository
from app.core.security import hash_password
from app.models.user_auth import UserRole

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.PROJECT_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

setup_exception_handlers(app)
app.include_router(auth_router)

@app.on_event("startup")
def seed_super_admin():
    db = SessionLocal()
    try:
        repo = AuthRepository(db)
        admin_email = "admin@servfolio.com"
        if not repo.get_by_email(admin_email):
            repo.create(
                email=admin_email,
                hashed_password=hash_password("admin123"),
                role=UserRole.ADMIN
            )
            print(f"[*] Super Admin account seeded: {admin_email}")
    finally:
        db.close()

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": settings.PROJECT_NAME}

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=settings.SERVICE_PORT)
