import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.config.settings import settings
from app.database.session import engine, Base, SessionLocal
from app.core.exceptions import setup_exception_handlers
from app.api.v1.post import router as post_router
from app.services.post_service import PostService

Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.PROJECT_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Static Uploads
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

setup_exception_handlers(app)
app.include_router(post_router)

@app.on_event("startup")
def seed_categories():
    db = SessionLocal()
    try:
        service = PostService(db)
        service.seed_categories_if_empty()
    finally:
        db.close()

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": settings.PROJECT_NAME}

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=settings.SERVICE_PORT)
