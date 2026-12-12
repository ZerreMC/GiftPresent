"""Read-only catalog queries."""

from typing import Any, Literal

from psycopg import AsyncConnection, sql
from psycopg.rows import DictRow

CatalogName = Literal['interests', 'categories', 'brands']

_CATALOG_COLUMNS: dict[CatalogName, sql.SQL] = {
    'interests': sql.SQL('id, name, description'),
    'categories': sql.SQL('id, parent_id, name, description'),
    'brands': sql.SQL('id, name, website'),
}


async def list_catalog(
    connection: AsyncConnection[DictRow],
    catalog: CatalogName,
    *,
    search: str | None,
    limit: int,
    offset: int,
) -> tuple[list[dict[str, Any]], int]:
    """List a global catalog with optional literal substring search."""
    where = sql.SQL('TRUE')
    params: tuple[object, ...] = ()
    if search is not None:
        where = sql.SQL('strpos(lower(name), lower(%s)) > 0')
        params = (search,)

    table = sql.Identifier(catalog)
    count_cursor = await connection.execute(
        sql.SQL('SELECT count(*) AS total FROM public.{} WHERE {}').format(table, where),
        params,
    )
    count_row = await count_cursor.fetchone()
    if count_row is None:
        raise RuntimeError(f'{catalog} count did not return a row')

    cursor = await connection.execute(
        sql.SQL('SELECT {} FROM public.{} WHERE {} ORDER BY lower(name), id LIMIT %s OFFSET %s').format(
            _CATALOG_COLUMNS[catalog],
            table,
            where,
        ),
        (*params, limit, offset),
    )
    return await cursor.fetchall(), int(count_row['total'])
