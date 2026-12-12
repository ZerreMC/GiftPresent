"""User profile API schemas."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


class ProfileResponse(BaseModel):
    """Public application profile for the authenticated user."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    display_name: str
    email: str
    avatar_url: str | None
    created_at: datetime
    updated_at: datetime


class ProfileUpdate(BaseModel):
    """Fields that the user may update on their own profile."""

    display_name: str | None = Field(default=None, min_length=1, max_length=100)
    avatar_url: str | None = None

    @model_validator(mode='after')
    def validate_patch(self) -> 'ProfileUpdate':  # noqa: N804 -- mode='after' validators are instance methods
        """Require at least one field and forbid a null display_name."""
        if not self.model_fields_set:
            raise ValueError('At least one field must be provided')
        if 'display_name' in self.model_fields_set and self.display_name is None:
            raise ValueError('display_name cannot be null')
        return self
