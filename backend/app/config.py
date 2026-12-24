from functools import lru_cache
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_name: str = "Furniro API"
    app_env: Literal["development", "test", "production"] = "development"
    jwt_secret_key: str | None = None
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = Field(default=60, ge=5, le=1440)
    database_url: str = "sqlite:///./furniro.db"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    seed_demo_data: bool = True

    @field_validator("cors_origins", mode="before")
    @classmethod
    def _normalize_cors_origins(cls, value: object) -> str:
        if isinstance(value, list):
            return ",".join(str(item).strip() for item in value if str(item).strip())
        if isinstance(value, str):
            return value.strip()
        return "http://localhost:3000,http://127.0.0.1:3000"

    @property
    def cors_origins_list(self) -> list[str]:
        origins = [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]
        return origins or ["http://localhost:3000"]

    @property
    def is_production(self) -> bool:
        return self.app_env == "production"

    def resolved_jwt_secret(self) -> str:
        secret = (self.jwt_secret_key or "").strip()
        placeholder_values = {
            "",
            "change-me",
            "change-me-for-local-dev-only",
            "replace-with-a-long-random-secret",
            "your-secret-key",
        }
        if secret.lower() in placeholder_values:
            if self.is_production:
                raise RuntimeError(
                    "JWT_SECRET_KEY must be set to a strong secret when APP_ENV=production."
                )
            # Safe local/test fallback only when unset. Never use in production.
            return "dev-only-insecure-jwt-secret-change-me"
        if self.is_production and len(secret) < 32:
            raise RuntimeError(
                "JWT_SECRET_KEY must be at least 32 characters when APP_ENV=production."
            )
        return secret


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
