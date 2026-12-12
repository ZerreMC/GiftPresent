"""Authenticated person preference endpoints."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg import AsyncConnection, IntegrityError
from psycopg.rows import DictRow

from app.auth.dependencies import CurrentUser, get_current_user, get_user_connection
from app.repositories.preferences import (
    find_missing_references,
    get_person_preferences,
    get_preference_row,
    patch_person_preferences,
    person_exists,
    put_person_preferences,
)
from app.schemas.preferences import (
    PersonPreferencesPatch,
    PersonPreferencesPut,
    PersonPreferencesResponse,
)

router = APIRouter(
    prefix='/people/{person_id}/preferences',
    tags=['Preferences'],
)


def _raise_invalid_references(missing: dict[str, list[str]]) -> None:
    if missing:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={
                'message': 'One or more catalog references do not exist',
                'invalid_references': missing,
            },
        )


def _concurrent_change() -> HTTPException:
    # Pre-checks run without locks: a concurrent write (budget, deleted catalog item) can still trip a constraint.
    return HTTPException(
        status_code=status.HTTP_409_CONFLICT,
        detail='Preferences or catalog changed concurrently; reload and retry',
    )


@router.get(
    '',
    response_model=PersonPreferencesResponse,
    summary='Get person preferences',
)
async def read_person_preferences(
    person_id: UUID,
    user: Annotated[CurrentUser, Depends(get_current_user)],
    connection: Annotated[AsyncConnection[DictRow], Depends(get_user_connection, scope='function')],
) -> PersonPreferencesResponse:
    """Return the current user's complete preference configuration for a person."""
    if not await person_exists(connection, user.id, person_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Person not found',
        )

    preferences = await get_person_preferences(connection, person_id)
    if preferences is None:
        # Not saved yet: return defaults so the form can start from them.
        return PersonPreferencesResponse(
            id=None,
            person_id=person_id,
            created_at=None,
            updated_at=None,
            **PersonPreferencesPut().model_dump(),
        )
    return PersonPreferencesResponse.model_validate(preferences)


@router.put(
    '',
    response_model=PersonPreferencesResponse,
    summary='Create or replace person preferences',
)
async def replace_person_preferences(
    person_id: UUID,
    payload: PersonPreferencesPut,
    user: Annotated[CurrentUser, Depends(get_current_user)],
    connection: Annotated[AsyncConnection[DictRow], Depends(get_user_connection, scope='function')],
) -> PersonPreferencesResponse:
    """Create or replace the preference configuration and its related collections."""
    if not await person_exists(connection, user.id, person_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Person not found',
        )

    values = payload.model_dump()
    missing = await find_missing_references(connection, values)
    _raise_invalid_references(missing)

    try:
        preferences = await put_person_preferences(connection, person_id, values)
    except IntegrityError as exc:
        raise _concurrent_change() from exc
    return PersonPreferencesResponse.model_validate(preferences)


@router.patch(
    '',
    response_model=PersonPreferencesResponse,
    summary='Partially update person preferences',
)
async def patch_preferences(
    person_id: UUID,
    payload: PersonPreferencesPatch,
    user: Annotated[CurrentUser, Depends(get_current_user)],
    connection: Annotated[AsyncConnection[DictRow], Depends(get_user_connection, scope='function')],
) -> PersonPreferencesResponse:
    """Update supplied preference fields; supplied collections are fully replaced."""
    if not await person_exists(connection, user.id, person_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Person not found',
        )

    current = await get_preference_row(connection, person_id)
    if current is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Person preferences not found; create them with PUT first',
        )

    changes = payload.model_dump(exclude_unset=True)
    budget_min = changes.get('budget_min', current['budget_min'])
    budget_max = changes.get('budget_max', current['budget_max'])
    if budget_min is not None and budget_max is not None and budget_min > budget_max:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail='budget_min cannot exceed budget_max',
        )

    missing = await find_missing_references(connection, changes)
    _raise_invalid_references(missing)

    try:
        preferences = await patch_person_preferences(connection, person_id, changes)
    except IntegrityError as exc:
        raise _concurrent_change() from exc
    if preferences is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Person preferences not found',
        )
    return PersonPreferencesResponse.model_validate(preferences)
