"""Persistence operations for person preferences."""

from typing import Any
from uuid import UUID

from psycopg import AsyncConnection, sql
from psycopg.rows import DictRow

from app.core.ids import uuid7

_PREFERENCE_COLUMNS = sql.SQL("""
    id,
    person_id,
    budget_min,
    budget_max,
    currency,
    additional_notes,
    recommendation_enabled,
    created_at,
    updated_at
""")

_SCALAR_FIELDS = frozenset(
    {
        'budget_min',
        'budget_max',
        'currency',
        'additional_notes',
        'recommendation_enabled',
    }
)

_REFERENCE_TABLES: dict[str, tuple[str, str]] = {
    'interests': ('interests', 'interest_id'),
    'categories': ('categories', 'category_id'),
    'brands': ('brands', 'brand_id'),
}


async def person_exists(
    connection: AsyncConnection[DictRow],
    owner_id: UUID,
    person_id: UUID,
) -> bool:
    """Return whether the person exists and belongs to owner_id."""
    cursor = await connection.execute(
        'SELECT 1 FROM public.people WHERE id = %s AND owner_id = %s',
        (person_id, owner_id),
    )
    return await cursor.fetchone() is not None


async def get_preference_row(
    connection: AsyncConnection[DictRow],
    person_id: UUID,
) -> dict[str, Any] | None:
    """Return the one-to-one preference row for a person."""
    cursor = await connection.execute(
        sql.SQL('SELECT {} FROM public.person_preferences WHERE person_id = %s').format(_PREFERENCE_COLUMNS),
        (person_id,),
    )
    return await cursor.fetchone()


async def get_person_preferences(
    connection: AsyncConnection[DictRow],
    person_id: UUID,
) -> dict[str, Any] | None:
    """Return preferences and all related interests, categories and brands."""
    preference = await get_preference_row(connection, person_id)
    if preference is None:
        return None

    interest_cursor = await connection.execute(
        """
        SELECT pi.interest_id, i.name, pi.relevance, pi.notes
        FROM public.person_interests AS pi
        JOIN public.interests AS i ON i.id = pi.interest_id
        WHERE pi.person_id = %s
        ORDER BY lower(i.name), i.id
        """,
        (person_id,),
    )
    category_cursor = await connection.execute(
        """
        SELECT ppc.category_id, c.name, ppc.preference_type, ppc.weight
        FROM public.person_preference_categories AS ppc
        JOIN public.categories AS c ON c.id = ppc.category_id
        WHERE ppc.person_preference_id = %s
        ORDER BY lower(c.name), c.id
        """,
        (preference['id'],),
    )
    brand_cursor = await connection.execute(
        """
        SELECT ppb.brand_id, b.name, ppb.preference_type
        FROM public.person_preference_brands AS ppb
        JOIN public.brands AS b ON b.id = ppb.brand_id
        WHERE ppb.person_preference_id = %s
        ORDER BY lower(b.name), b.id
        """,
        (preference['id'],),
    )

    result = dict(preference)
    result['interests'] = await interest_cursor.fetchall()
    result['categories'] = await category_cursor.fetchall()
    result['brands'] = await brand_cursor.fetchall()
    return result


async def find_missing_references(
    connection: AsyncConnection[DictRow],
    collections: dict[str, list[dict[str, Any]]],
) -> dict[str, list[str]]:
    """Return unknown catalog IDs grouped by payload collection."""
    missing: dict[str, list[str]] = {}
    for collection_name, (table_name, id_field) in _REFERENCE_TABLES.items():
        items = collections.get(collection_name, [])
        identifiers = [item[id_field] for item in items]
        if not identifiers:
            continue

        placeholders = sql.SQL(', ').join(sql.Placeholder() for _ in identifiers)
        query = sql.SQL('SELECT id FROM public.{} WHERE id IN ({})').format(
            sql.Identifier(table_name),
            placeholders,
        )
        cursor = await connection.execute(query, identifiers)
        existing = {row['id'] for row in await cursor.fetchall()}
        unknown = [str(identifier) for identifier in identifiers if identifier not in existing]
        if unknown:
            missing[collection_name] = unknown
    return missing


async def _replace_person_interests(
    connection: AsyncConnection[DictRow],
    person_id: UUID,
    items: list[dict[str, Any]],
) -> None:
    await connection.execute(
        'DELETE FROM public.person_interests WHERE person_id = %s',
        (person_id,),
    )
    if items:
        await connection.cursor().executemany(
            """
            INSERT INTO public.person_interests (person_id, interest_id, relevance, notes)
            VALUES (%s, %s, %s, %s)
            """,
            [(person_id, item['interest_id'], item.get('relevance', 3), item.get('notes')) for item in items],
        )


async def _replace_preference_categories(
    connection: AsyncConnection[DictRow],
    preference_id: UUID,
    items: list[dict[str, Any]],
) -> None:
    await connection.execute(
        'DELETE FROM public.person_preference_categories WHERE person_preference_id = %s',
        (preference_id,),
    )
    if items:
        await connection.cursor().executemany(
            """
            INSERT INTO public.person_preference_categories (
                person_preference_id, category_id, preference_type, weight
            )
            VALUES (%s, %s, %s, %s)
            """,
            [
                (
                    preference_id,
                    item['category_id'],
                    item['preference_type'],
                    item.get('weight'),
                )
                for item in items
            ],
        )


async def _replace_preference_brands(
    connection: AsyncConnection[DictRow],
    preference_id: UUID,
    items: list[dict[str, Any]],
) -> None:
    await connection.execute(
        'DELETE FROM public.person_preference_brands WHERE person_preference_id = %s',
        (preference_id,),
    )
    if items:
        await connection.cursor().executemany(
            """
            INSERT INTO public.person_preference_brands (
                person_preference_id, brand_id, preference_type
            )
            VALUES (%s, %s, %s)
            """,
            [(preference_id, item['brand_id'], item['preference_type']) for item in items],
        )


async def put_person_preferences(
    connection: AsyncConnection[DictRow],
    person_id: UUID,
    values: dict[str, Any],
) -> dict[str, Any]:
    """Create or fully replace a person's preference configuration."""
    preference_id = uuid7()
    cursor = await connection.execute(
        sql.SQL("""
            INSERT INTO public.person_preferences (
                id, person_id, budget_min, budget_max, currency,
                additional_notes, recommendation_enabled
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            ON CONFLICT (person_id) DO UPDATE SET
                budget_min = EXCLUDED.budget_min,
                budget_max = EXCLUDED.budget_max,
                currency = EXCLUDED.currency,
                additional_notes = EXCLUDED.additional_notes,
                recommendation_enabled = EXCLUDED.recommendation_enabled
            RETURNING {}
        """).format(_PREFERENCE_COLUMNS),
        (
            preference_id,
            person_id,
            values['budget_min'],
            values['budget_max'],
            values['currency'],
            values['additional_notes'],
            values['recommendation_enabled'],
        ),
    )
    preference = await cursor.fetchone()
    if preference is None:
        raise RuntimeError('Preference upsert did not return a row')

    await _replace_person_interests(connection, person_id, values['interests'])
    await _replace_preference_categories(connection, preference['id'], values['categories'])
    await _replace_preference_brands(connection, preference['id'], values['brands'])

    result = await get_person_preferences(connection, person_id)
    if result is None:
        raise RuntimeError('Preference row disappeared after upsert')
    return result


async def patch_person_preferences(
    connection: AsyncConnection[DictRow],
    person_id: UUID,
    changes: dict[str, Any],
) -> dict[str, Any] | None:
    """Partially update scalar fields and/or replace supplied collections."""
    preference = await get_preference_row(connection, person_id)
    if preference is None:
        return None

    scalar_changes = {field: value for field, value in changes.items() if field in _SCALAR_FIELDS}
    if scalar_changes:
        assignments = sql.SQL(', ').join(
            sql.SQL('{} = {}').format(sql.Identifier(field), sql.Placeholder()) for field in scalar_changes
        )
        cursor = await connection.execute(
            sql.SQL('UPDATE public.person_preferences SET {} WHERE person_id = %s RETURNING id').format(assignments),
            (*scalar_changes.values(), person_id),
        )
        if await cursor.fetchone() is None:
            return None

    preference_id = preference['id']
    collection_fields = {'interests', 'categories', 'brands'}
    if not scalar_changes and collection_fields.intersection(changes):
        # Keep the parent resource timestamp meaningful when only relations change.
        await connection.execute(
            'UPDATE public.person_preferences SET updated_at = now() WHERE person_id = %s',
            (person_id,),
        )

    if 'interests' in changes:
        await _replace_person_interests(connection, person_id, changes['interests'])
    if 'categories' in changes:
        await _replace_preference_categories(connection, preference_id, changes['categories'])
    if 'brands' in changes:
        await _replace_preference_brands(connection, preference_id, changes['brands'])

    return await get_person_preferences(connection, person_id)
