"""
Application configuration.
"""

from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict
from enum import StrEnum, unique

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
    APPLICATION_HOST: str = Field(default=..., min_length=1)
    APPLICATION_PORT: int = Field(default=..., ge=1, le=65535)
    APPLICATION_LOG_LEVEL: LogLevel = Field(default=LogLevel.INFO, description='The logging level to use.')

    # Frontend Variables
    FRONTEND_URL: str | None = Field(default=None, min_length=1)

    DATABASE_URL: str | None = Field(default=None, min_length=1)
    DATABASE_USERNAME: str | None = Field(default=None, min_length=1)
    DATABASE_PASSWORD: str | None = Field(default=None, min_length=1)
    DATABASE_HOST: str | None = Field(default=None, min_length=1)
    DATABASE_PORT: int | None = Field(default=None, ge=1, le=65535)
    DATABASE_NAME: str | None = Field(default=None, min_length=1)

    # Supabase Auth
    SUPABASE_URL: str | None = Field(default=None, min_length=1)
    SUPABASE_JWT_SECRET: str | None = Field(default=None, min_length=1)
    SUPABASE_JWT_AUDIENCE: str = Field(default="authenticated", min_length=1)

    model_config = SettingsConfigDict(
        env_file=REPOSITORY_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
        env_ignore_empty=True,
    )


Settings = _Settings()
