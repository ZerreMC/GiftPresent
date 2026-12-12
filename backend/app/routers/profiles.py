"""Authenticated user profile endpoints."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import AsyncConnection
from psycopg.rows import DictRow

from app.auth.dependencies import CurrentUser, get_current_user, get_user_connection
from app.repositories.profiles import get_profile, update_profile
from app.schemas.profiles import ProfileResponse, ProfileUpdate

router = APIRouter(prefix='/profiles', tags=['Profiles'])


@router.get(
    '/me',
    response_model=ProfileResponse,
    summary='Get current user profile',
)
async def read_my_profile(
    user: Annotated[CurrentUser, Depends(get_current_user)],
    connection: Annotated[AsyncConnection[DictRow], Depends(get_user_connection, scope='function')],
) -> ProfileResponse:
    """Return the current user's profile."""
    profile = await get_profile(connection, user.id)
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='User profile not found',
        )
    return ProfileResponse.model_validate(profile)


@router.patch(
    '/me',
    response_model=ProfileResponse,
    summary='Update current user profile',
)
async def patch_my_profile(
    changes: ProfileUpdate,
    user: Annotated[CurrentUser, Depends(get_current_user)],
    connection: Annotated[AsyncConnection[DictRow], Depends(get_user_connection, scope='function')],
) -> ProfileResponse:
    """Partially update the current user's profile."""
    profile = await update_profile(
        connection,
        user.id,
        changes.model_dump(exclude_unset=True),
    )
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='User profile not found',
        )
    return ProfileResponse.model_validate(profile)
