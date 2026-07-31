import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.router import router as gateway_router

app = FastAPI(title=settings.PROJECT_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(gateway_router)

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "downstream": {
            "auth": settings.AUTH_SERVICE_URL,
            "user": settings.USER_SERVICE_URL,
            "ngo": settings.NGO_SERVICE_URL,
            "admin": settings.ADMIN_SERVICE_URL,
            "post": settings.POST_SERVICE_URL
        }
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=settings.SERVICE_PORT)
