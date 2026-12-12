"""Persistence operations for user profiles."""

from uuid import UUID

from psycopg import AsyncConnection, sql
from psycopg.rows import DictRow

_PROFILE_COLUMNS = sql.SQL("""
    id,
    display_name,
    email,
    avatar_url,
    created_at,
    updated_at
""")


async def get_profile(
    connection: AsyncConnection[DictRow],
    user_id: UUID,
) -> dict | None:
    """Return the user's profile, or None if it does not exist."""
    cursor = await connection.execute(
        sql.SQL('SELECT {} FROM public.user_profiles WHERE id = %s').format(_PROFILE_COLUMNS),
        (user_id,),
    )
    return await cursor.fetchone()


async def update_profile(
    connection: AsyncConnection[DictRow],
    user_id: UUID,
    changes: dict[str, object],
) -> dict | None:
    """Update only explicitly supplied, schema-approved profile fields."""
    assignments = sql.SQL(', ').join(
        sql.SQL('{} = {}').format(sql.Identifier(field), sql.Placeholder()) for field in changes
    )
    query = sql.SQL('UPDATE public.user_profiles SET {} WHERE id = %s RETURNING {}').format(
        assignments, _PROFILE_COLUMNS
    )

    cursor = await connection.execute(
        query,
        (*changes.values(), user_id),
    )
    return await cursor.fetchone()
