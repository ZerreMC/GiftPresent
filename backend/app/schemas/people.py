"""People API request and response schemas."""

from datetime import date, datetime
from decimal import Decimal
from enum import StrEnum
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class PersonRelationship(StrEnum):
    """Values supported by public.person_relationship."""

    FRIENDS = 'FRIENDS'
    FAMILY = 'FAMILY'
    RELATIONSHIP = 'RELATIONSHIP'
    ACQUAINTANCE = 'ACQUAINTANCE'


class PersonFields(BaseModel):
    """Fields shared by person creation and update payloads."""

    model_config = ConfigDict(extra='forbid')

    name: str = Field(min_length=1, max_length=100)
    surname: str | None = Field(default=None, max_length=100)
    nickname: str | None = Field(default=None, max_length=100)
    relationship: PersonRelationship
    birthday: date | None = None
    description: str | None = None
    height_cm: int | None = Field(default=None, gt=0, le=32767)
    weight_kg: Decimal | None = Field(default=None, gt=0, max_digits=6, decimal_places=2)
    clothing_size: str | None = Field(default=None, max_length=20)
    shoe_size: Decimal | None = Field(default=None, gt=0, max_digits=4, decimal_places=1)
    ring_size: str | None = Field(default=None, max_length=20)

    @field_validator('name')
    @classmethod
    def normalize_name(cls, value: str) -> str:
        """Strip whitespace and reject a blank name."""
        value = value.strip()
        if not value:
            raise ValueError('name cannot be blank')
        return value


class PersonCreate(PersonFields):
    """Payload required to create a person."""


class PersonUpdate(BaseModel):
    """Partial update payload; omitted fields remain unchanged."""

    model_config = ConfigDict(extra='forbid')

    name: str | None = Field(default=None, min_length=1, max_length=100)
    surname: str | None = Field(default=None, max_length=100)
    nickname: str | None = Field(default=None, max_length=100)
    relationship: PersonRelationship | None = None
    birthday: date | None = None
    description: str | None = None
    height_cm: int | None = Field(default=None, gt=0, le=32767)
    weight_kg: Decimal | None = Field(default=None, gt=0, max_digits=6, decimal_places=2)
    clothing_size: str | None = Field(default=None, max_length=20)
    shoe_size: Decimal | None = Field(default=None, gt=0, max_digits=4, decimal_places=1)
    ring_size: str | None = Field(default=None, max_length=20)

    @field_validator('name')
    @classmethod
    def normalize_name(cls, value: str | None) -> str | None:
        """Strip whitespace and reject a blank name."""
        if value is None:
            return value
        value = value.strip()
        if not value:
            raise ValueError('name cannot be blank')
        return value

    @model_validator(mode='after')
    def validate_patch(self) -> 'PersonUpdate':  # noqa: N804 -- mode='after' validators are instance methods
        """Require at least one field and forbid nulls on required columns."""
        if not self.model_fields_set:
            raise ValueError('At least one field must be provided')
        for field in ('name', 'relationship'):
            if field in self.model_fields_set and getattr(self, field) is None:
                raise ValueError(f'{field} cannot be null')
        return self


class PersonResponse(BaseModel):
    """Person representation returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    surname: str | None
    nickname: str | None
    relationship: PersonRelationship
    birthday: date | None
    description: str | None
    height_cm: int | None
    weight_kg: Decimal | None
    clothing_size: str | None
    shoe_size: Decimal | None
    ring_size: str | None
    created_at: datetime
    updated_at: datetime


class PeoplePage(BaseModel):
    """Paginated people collection."""

    items: list[PersonResponse]
    total: int
    limit: int
    offset: int
