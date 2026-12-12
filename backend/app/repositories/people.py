"""Persistence operations for people."""

from typing import Any
from uuid import UUID

from psycopg import AsyncConnection, sql
from psycopg.rows import DictRow

from app.core.ids import uuid7

_PERSON_COLUMNS = sql.SQL("""
    id,
    name,
    surname,
    nickname,
    relationship,
    birthday,
    description,
    height_cm,
    weight_kg,
    clothing_size,
    shoe_size,
    ring_size,
    created_at,
    updated_at
""")

_CREATE_FIELDS: tuple[str, ...] = (
    'name',
    'surname',
    'nickname',
    'relationship',
    'birthday',
    'description',
    'height_cm',
    'weight_kg',
    'clothing_size',
    'shoe_size',
    'ring_size',
)

_SEARCH_FIELDS: tuple[str, ...] = ('name', 'surname', 'nickname')


async def list_people(
    connection: AsyncConnection[DictRow],
    owner_id: UUID,
    *,
    search: str | None,
    limit: int,
    offset: int,
) -> tuple[list[dict[str, Any]], int]:
    """List only the owner's people, optionally matching a literal substring."""
    where = sql.SQL('owner_id = %s')
    params: tuple[object, ...] = (owner_id,)
    if search is not None:
        matches = sql.SQL(' OR ').join(
            sql.SQL("strpos(lower(coalesce({}, '')), lower(%s)) > 0").format(sql.Identifier(field))
            for field in _SEARCH_FIELDS
        )
        where = sql.SQL('{} AND ({})').format(where, matches)
        params = (owner_id, *(search for _ in _SEARCH_FIELDS))

    count_cursor = await connection.execute(
        sql.SQL('SELECT count(*) AS total FROM public.people WHERE {}').format(where),
        params,
    )
    count_row = await count_cursor.fetchone()
    if count_row is None:
        raise RuntimeError('People count did not return a row')
    total = int(count_row['total'])

    cursor = await connection.execute(
        sql.SQL('SELECT {} FROM public.people WHERE {} ORDER BY created_at DESC, id DESC LIMIT %s OFFSET %s').format(
            _PERSON_COLUMNS, where
        ),
        (*params, limit, offset),
    )
    rows = await cursor.fetchall()
    return rows, total


async def get_person(
    connection: AsyncConnection[DictRow],
    owner_id: UUID,
    person_id: UUID,
) -> dict[str, Any] | None:
    """Return one of the owner's people, or None if missing or not owned."""
    query = sql.SQL('SELECT {} FROM public.people WHERE id = %s AND owner_id = %s').format(_PERSON_COLUMNS)
    cursor = await connection.execute(
        query,
        (person_id, owner_id),
    )
    return await cursor.fetchone()


async def create_person(
    connection: AsyncConnection[DictRow],
    owner_id: UUID,
    values: dict[str, object],
) -> dict[str, Any]:
    """Insert a person owned by owner_id with a UUIDv7 identifier."""
    person_id = uuid7()
    columns = ('id', 'owner_id', *_CREATE_FIELDS)
    query = sql.SQL('INSERT INTO public.people ({}) VALUES ({}) RETURNING {}').format(
        sql.SQL(', ').join(map(sql.Identifier, columns)),
        sql.SQL(', ').join(sql.Placeholder() for _ in columns),
        _PERSON_COLUMNS,
    )
    params = (person_id, owner_id, *(values[field] for field in _CREATE_FIELDS))
    cursor = await connection.execute(query, params)
    row = await cursor.fetchone()
    if row is None:
        raise RuntimeError('Person insert did not return a row')
    return row


async def update_person(
    connection: AsyncConnection[DictRow],
    owner_id: UUID,
    person_id: UUID,
    changes: dict[str, object],
) -> dict[str, Any] | None:
    """Update only explicitly supplied, schema-approved person fields."""
    assignments = sql.SQL(', ').join(
        sql.SQL('{} = {}').format(sql.Identifier(field), sql.Placeholder()) for field in changes
    )
    query = sql.SQL('UPDATE public.people SET {} WHERE id = %s AND owner_id = %s RETURNING {}').format(
        assignments, _PERSON_COLUMNS
    )
    cursor = await connection.execute(
        query,
        (*changes.values(), person_id, owner_id),
    )
    return await cursor.fetchone()


async def delete_person(
    connection: AsyncConnection[DictRow],
    owner_id: UUID,
    person_id: UUID,
) -> bool:
    """Delete one of the owner's people; return False if nothing was deleted."""
    cursor = await connection.execute(
        'DELETE FROM public.people WHERE id = %s AND owner_id = %s RETURNING id',
        (person_id, owner_id),
    )
    return await cursor.fetchone() is not None
