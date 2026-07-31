from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "ServFolio API Gateway"
    SERVICE_PORT: int = 8000
    
    AUTH_SERVICE_URL: str = "http://127.0.0.1:8001"
    USER_SERVICE_URL: str = "http://127.0.0.1:8002"
    NGO_SERVICE_URL: str = "http://127.0.0.1:8003"
    ADMIN_SERVICE_URL: str = "http://127.0.0.1:8004"
    POST_SERVICE_URL: str = "http://127.0.0.1:8005"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
