"""Authenticated read-only catalog endpoints."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from psycopg import AsyncConnection
from psycopg.rows import DictRow

from app.auth.dependencies import get_user_connection
from app.repositories.catalogs import list_catalog
from app.schemas.catalogs import (
    BrandResponse,
    CatalogPage,
    CategoryResponse,
    InterestResponse,
)

router = APIRouter(tags=['Catalogs'])


@router.get(
    '/interests',
    response_model=CatalogPage[InterestResponse],
    summary='List available interests',
)
async def read_interests(
    connection: Annotated[AsyncConnection[DictRow], Depends(get_user_connection)],
    search: Annotated[str | None, Query(min_length=1, max_length=100)] = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> CatalogPage[InterestResponse]:
    """List available interests for preference selection."""
    normalized_search = search.strip() if search is not None else None
    if normalized_search == '':
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail='search cannot be blank',
        )
    rows, total = await list_catalog(
        connection,
        'interests',
        search=normalized_search,
        limit=limit,
        offset=offset,
    )
    return CatalogPage[InterestResponse](
        items=[InterestResponse.model_validate(row) for row in rows],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.get(
    '/categories',
    response_model=CatalogPage[CategoryResponse],
    summary='List available categories',
)
async def read_categories(
    connection: Annotated[AsyncConnection[DictRow], Depends(get_user_connection)],
    search: Annotated[str | None, Query(min_length=1, max_length=100)] = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> CatalogPage[CategoryResponse]:
    """List categories as a flat collection with parent identifiers."""
    normalized_search = search.strip() if search is not None else None
    if normalized_search == '':
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail='search cannot be blank',
        )
    rows, total = await list_catalog(
        connection,
        'categories',
        search=normalized_search,
        limit=limit,
        offset=offset,
    )
    return CatalogPage[CategoryResponse](
        items=[CategoryResponse.model_validate(row) for row in rows],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.get('/brands', response_model=CatalogPage[BrandResponse], summary='List available brands')
async def read_brands(
    connection: Annotated[AsyncConnection[DictRow], Depends(get_user_connection)],
    search: Annotated[str | None, Query(min_length=1, max_length=100)] = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> CatalogPage[BrandResponse]:
    """List brands for preference selection."""
    normalized_search = search.strip() if search is not None else None
    if normalized_search == '':
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail='search cannot be blank',
        )
    rows, total = await list_catalog(
        connection,
        'brands',
        search=normalized_search,
        limit=limit,
        offset=offset,
    )
    return CatalogPage[BrandResponse](
        items=[BrandResponse.model_validate(row) for row in rows],
        total=total,
        limit=limit,
        offset=offset,
    )
