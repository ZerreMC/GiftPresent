"""Persistence operations for user profiles."""

from uuid import UUID

from psycopg import AsyncConnection, sql


_PROFILE_COLUMNS = """
    id,
    display_name,
    email,
    avatar_url,
    created_at,
    updated_at
"""


async def get_profile(
    connection: AsyncConnection,
    user_id: UUID,
) -> dict | None:
    cursor = await connection.execute(
        f"SELECT {_PROFILE_COLUMNS} FROM public.user_profiles WHERE id = %s",
        (user_id,),
    )
    return await cursor.fetchone()


async def update_profile(
    connection: AsyncConnection,
    user_id: UUID,
    changes: dict[str, object],
) -> dict | None:
    """Update only explicitly supplied, schema-approved profile fields."""
    assignments = sql.SQL(", ").join(
        sql.SQL("{} = {}").format(sql.Identifier(field), sql.Placeholder())
        for field in changes
    )
    query = sql.SQL(
        "UPDATE public.user_profiles SET {} WHERE id = %s RETURNING "
    ).format(assignments) + sql.SQL(_PROFILE_COLUMNS)

    cursor = await connection.execute(
        query,
        (*changes.values(), user_id),
    )
    return await cursor.fetchone()
