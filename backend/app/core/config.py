"""
Application configuration.
"""

from enum import StrEnum, unique
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

# config.py -> core -> app -> backend -> repository root.
REPOSITORY_ROOT: Path = Path(__file__).resolve().parents[3]


@unique
class LogLevel(StrEnum):
    """
    This class represents the LogLevel enum.
    """

    CRITICAL = 'critical'
    ERROR = 'error'
    WARNING = 'warning'
    INFO = 'info'
    DEBUG = 'debug'


class _Settings(BaseSettings):
    # Application Variables
    # Only used by `python -m app.main` (uvicorn). Vercel ignores them.
    APPLICATION_HOST: str = Field(default="127.0.0.1", min_length=1)
    APPLICATION_PORT: int = Field(default=8000, ge=1, le=65535)
    APPLICATION_LOG_LEVEL: LogLevel = Field(default=LogLevel.INFO, description='The logging level to use.')

    # Frontend Variables
    # Comma-separated list of allowed origins, e.g. https://giftpresent.vercel.app
    FRONTEND_URL: str | None = Field(default=None, min_length=1)
    # Optional regex for Vercel preview origins,
    # e.g. ^https://giftpresent-[a-z0-9-]+-zerremcs-projects\.vercel\.app$
    FRONTEND_ORIGIN_REGEX: str | None = Field(default=None, min_length=1)

    DATABASE_URL: str | None = Field(default=None, min_length=1)
    DATABASE_USERNAME: str | None = Field(default=None, min_length=1)
    DATABASE_PASSWORD: str | None = Field(default=None, min_length=1)
    DATABASE_HOST: str | None = Field(default=None, min_length=1)
    DATABASE_PORT: int | None = Field(default=None, ge=1, le=65535)
    DATABASE_NAME: str | None = Field(default=None, min_length=1)

    # Supabase Auth
    SUPABASE_URL: str | None = Field(default=None, min_length=1)
    SUPABASE_JWT_SECRET: str | None = Field(default=None, min_length=1)
    SUPABASE_JWT_AUDIENCE: str = Field(default='authenticated', min_length=1)

    model_config = SettingsConfigDict(
        env_file=REPOSITORY_ROOT / '.env',
        env_file_encoding='utf-8',
        extra='ignore',
        env_ignore_empty=True,
    )


Settings = _Settings()
