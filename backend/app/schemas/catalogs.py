"""Read-only catalog API response schemas."""

from typing import Generic, TypeVar
from uuid import UUID

from pydantic import BaseModel


class InterestResponse(BaseModel):
    """An available interest."""

    id: UUID
    name: str
    description: str | None


class CategoryResponse(BaseModel):
    """An available hierarchical category."""

    id: UUID
    parent_id: UUID | None
    name: str
    description: str | None


class BrandResponse(BaseModel):
    """An available brand."""

    id: UUID
    name: str
    website: str | None


CatalogItem = TypeVar('CatalogItem', InterestResponse, CategoryResponse, BrandResponse)


class CatalogPage(BaseModel, Generic[CatalogItem]):
    """Paginated catalog response."""

    items: list[CatalogItem]
    total: int
    limit: int
    offset: int
