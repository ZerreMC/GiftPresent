"""Authenticated people endpoints."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from psycopg import AsyncConnection
from psycopg.rows import DictRow

from app.auth.dependencies import CurrentUser, get_current_user, get_user_connection
from app.repositories.people import (
    create_person,
    delete_person,
    get_person,
    list_people,
    update_person,
)
from app.schemas.people import PeoplePage, PersonCreate, PersonResponse, PersonUpdate

router = APIRouter(prefix='/people', tags=['People'])


@router.get(
    '',
    response_model=PeoplePage,
    summary='List people',
)
async def read_people(
    user: Annotated[CurrentUser, Depends(get_current_user)],
    connection: Annotated[AsyncConnection[DictRow], Depends(get_user_connection, scope='function')],
    search: Annotated[str | None, Query(min_length=1, max_length=100)] = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> PeoplePage:
    """List the current user's people, newest first."""
    normalized_search = search.strip() if search is not None else None
    if normalized_search == '':
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail='search cannot be blank',
        )
    rows, total = await list_people(
        connection,
        user.id,
        search=normalized_search,
        limit=limit,
        offset=offset,
    )
    return PeoplePage(
        items=[PersonResponse.model_validate(row) for row in rows],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.post(
    '',
    response_model=PersonResponse,
    status_code=status.HTTP_201_CREATED,
    summary='Create person',
)
async def add_person(
    payload: PersonCreate,
    user: Annotated[CurrentUser, Depends(get_current_user)],
    connection: Annotated[AsyncConnection[DictRow], Depends(get_user_connection, scope='function')],
) -> PersonResponse:
    """Create a person owned by the current user."""
    person = await create_person(
        connection,
        user.id,
        payload.model_dump(),
    )
    return PersonResponse.model_validate(person)


@router.get(
    '/{person_id}',
    response_model=PersonResponse,
    summary='Get person by identifier',
)
async def read_person(
    person_id: UUID,
    user: Annotated[CurrentUser, Depends(get_current_user)],
    connection: Annotated[AsyncConnection[DictRow], Depends(get_user_connection, scope='function')],
) -> PersonResponse:
    """Return one of the current user's people."""
    person = await get_person(connection, user.id, person_id)
    if person is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Person not found',
        )
    return PersonResponse.model_validate(person)


@router.patch(
    '/{person_id}',
    response_model=PersonResponse,
    summary='Update person',
)
async def patch_person(
    person_id: UUID,
    payload: PersonUpdate,
    user: Annotated[CurrentUser, Depends(get_current_user)],
    connection: Annotated[AsyncConnection[DictRow], Depends(get_user_connection, scope='function')],
) -> PersonResponse:
    """Partially update one of the current user's people."""
    person = await update_person(
        connection,
        user.id,
        person_id,
        payload.model_dump(exclude_unset=True),
    )
    if person is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Person not found',
        )
    return PersonResponse.model_validate(person)


@router.delete(
    '/{person_id}',
    status_code=status.HTTP_204_NO_CONTENT,
    summary='Delete person',
)
async def remove_person(
    person_id: UUID,
    user: Annotated[CurrentUser, Depends(get_current_user)],
    connection: Annotated[AsyncConnection[DictRow], Depends(get_user_connection, scope='function')],
) -> Response:
    """Delete one of the current user's people."""
    deleted = await delete_person(connection, user.id, person_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Person not found',
        )
    return Response(status_code=status.HTTP_204_NO_CONTENT)
