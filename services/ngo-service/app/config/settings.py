import os
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "ServFolio NGO Service"
    SERVICE_PORT: int = 8003
    DATABASE_URL: str = "sqlite:///./ngo.db"
    AUTH_SERVICE_URL: str = "http://127.0.0.1:8001"

    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
