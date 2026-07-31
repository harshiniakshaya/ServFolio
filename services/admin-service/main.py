import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.settings import settings
from app.database.session import engine, Base, SessionLocal
from app.core.exceptions import setup_exception_handlers
from app.api.v1.admin import router as admin_router
from app.repositories.admin_repository import AdminRepository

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
app.include_router(admin_router)

@app.on_event("startup")
def seed_admin_profile():
    db = SessionLocal()
    try:
        repo = AdminRepository(db)
        admin_email = "admin@servfolio.com"
        if not repo.get_by_email(admin_email):
            repo.create(
                auth_id="super-admin-auth-id",
                name="Super Admin",
                email=admin_email,
                role="SUPER_ADMIN"
            )
            print(f"[*] Super Admin profile seeded: {admin_email}")
    finally:
        db.close()

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": settings.PROJECT_NAME}

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=settings.SERVICE_PORT)
