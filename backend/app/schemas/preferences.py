"""Person preference API request and response schemas."""

from datetime import datetime
from decimal import Decimal
from enum import StrEnum
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


class PreferenceType(StrEnum):
    """Values supported by public.preference_type."""

    PREFER = 'PREFER'
    EXCLUDE = 'EXCLUDE'


class PersonInterestInput(BaseModel):
    """An interest and its relevance for one person."""

    model_config = ConfigDict(extra='forbid')

    interest_id: UUID
    relevance: int = Field(default=3, ge=1, le=5)
    notes: str | None = Field(default=None, max_length=10_000)


class PersonPreferenceCategoryInput(BaseModel):
    """A category that a person prefers or excludes."""

    model_config = ConfigDict(extra='forbid')

    category_id: UUID
    preference_type: PreferenceType
    weight: int | None = Field(default=None, ge=1, le=5)

    @model_validator(mode='after')
    def validate_weight(self) -> 'PersonPreferenceCategoryInput':  # noqa: N804 -- mode='after' validators are instance methods
        """Match the database CHECK constraint for category preference weights."""
        if self.preference_type is PreferenceType.PREFER and self.weight is None:
            raise ValueError('weight is required when preference_type is PREFER')
        if self.preference_type is PreferenceType.EXCLUDE and self.weight is not None:
            raise ValueError('weight must be null when preference_type is EXCLUDE')
        return self


class PersonPreferenceBrandInput(BaseModel):
    """A brand that a person prefers or excludes."""

    model_config = ConfigDict(extra='forbid')

    brand_id: UUID
    preference_type: PreferenceType


class _PreferenceCollections(BaseModel):
    """Shared validation for collection replacement payloads."""

    interests: list[PersonInterestInput] = Field(default_factory=list)
    categories: list[PersonPreferenceCategoryInput] = Field(default_factory=list)
    brands: list[PersonPreferenceBrandInput] = Field(default_factory=list)

    @model_validator(mode='after')
    def validate_unique_references(self) -> '_PreferenceCollections':  # noqa: N804 -- mode='after' validators are instance methods
        """Reject duplicate IDs before reaching the database primary keys."""
        collections = (
            ('interests', self.interests, 'interest_id'),
            ('categories', self.categories, 'category_id'),
            ('brands', self.brands, 'brand_id'),
        )
        for collection_name, items, id_field in collections:
            identifiers = [getattr(item, id_field) for item in items]
            if len(identifiers) != len(set(identifiers)):
                raise ValueError(f'{collection_name} contains duplicate identifiers')
        return self


class PersonPreferencesPut(_PreferenceCollections):
    """Replace the complete preference configuration for a person."""

    model_config = ConfigDict(extra='forbid')

    budget_min: Decimal | None = Field(default=None, ge=0, max_digits=10, decimal_places=2)
    budget_max: Decimal | None = Field(default=None, ge=0, max_digits=10, decimal_places=2)
    currency: str = Field(default='EUR', min_length=3, max_length=3, pattern=r'^[A-Z]{3}$')
    additional_notes: str | None = Field(default=None, max_length=10_000)
    recommendation_enabled: bool = True

    @model_validator(mode='after')
    def validate_budget_range(self) -> 'PersonPreferencesPut':  # noqa: N804 -- mode='after' validators are instance methods
        """Ensure the lower budget does not exceed the upper budget."""
        if self.budget_min is not None and self.budget_max is not None and self.budget_min > self.budget_max:
            raise ValueError('budget_min cannot exceed budget_max')
        return self


class PersonPreferencesPatch(BaseModel):
    """Partially update preference fields and/or replace selected collections."""

    model_config = ConfigDict(extra='forbid')

    budget_min: Decimal | None = Field(default=None, ge=0, max_digits=10, decimal_places=2)
    budget_max: Decimal | None = Field(default=None, ge=0, max_digits=10, decimal_places=2)
    currency: str | None = Field(
        default=None,
        min_length=3,
        max_length=3,
        pattern=r'^[A-Z]{3}$',
    )
    additional_notes: str | None = Field(default=None, max_length=10_000)
    recommendation_enabled: bool | None = None
    interests: list[PersonInterestInput] | None = None
    categories: list[PersonPreferenceCategoryInput] | None = None
    brands: list[PersonPreferenceBrandInput] | None = None

    @model_validator(mode='after')
    def validate_patch(self) -> 'PersonPreferencesPatch':  # noqa: N804 -- mode='after' validators are instance methods
        """Require a change and distinguish omitted collections from empty ones."""
        if not self.model_fields_set:
            raise ValueError('At least one field must be provided')

        non_nullable_fields = (
            'currency',
            'recommendation_enabled',
            'interests',
            'categories',
            'brands',
        )
        for field_name in non_nullable_fields:
            if field_name in self.model_fields_set and getattr(self, field_name) is None:
                raise ValueError(f'{field_name} cannot be null; use an empty list to clear a collection')

        collections = (
            ('interests', self.interests, 'interest_id'),
            ('categories', self.categories, 'category_id'),
            ('brands', self.brands, 'brand_id'),
        )
        for collection_name, items, id_field in collections:
            if items is None:
                continue
            identifiers = [getattr(item, id_field) for item in items]
            if len(identifiers) != len(set(identifiers)):
                raise ValueError(f'{collection_name} contains duplicate identifiers')
        return self


class PersonInterestResponse(BaseModel):
    """Interest assigned to a person."""

    interest_id: UUID
    name: str
    relevance: int
    notes: str | None


class PersonPreferenceCategoryResponse(BaseModel):
    """Preferred or excluded category."""

    category_id: UUID
    name: str
    preference_type: PreferenceType
    weight: int | None


class PersonPreferenceBrandResponse(BaseModel):
    """Preferred or excluded brand."""

    brand_id: UUID
    name: str
    preference_type: PreferenceType


class PersonPreferencesResponse(BaseModel):
    """Complete preference configuration for one person.

    id, created_at and updated_at are null when nothing has been saved yet.
    """

    id: UUID | None
    person_id: UUID
    budget_min: Decimal | None
    budget_max: Decimal | None
    currency: str
    additional_notes: str | None
    recommendation_enabled: bool
    created_at: datetime | None
    updated_at: datetime | None
    interests: list[PersonInterestResponse]
    categories: list[PersonPreferenceCategoryResponse]
    brands: list[PersonPreferenceBrandResponse]
