"""PostgreSQL connection pool and request-scoped connection dependency."""

from collections.abc import AsyncIterator

from fastapi import Request
from psycopg import AsyncConnection
from psycopg.conninfo import make_conninfo
from psycopg.rows import dict_row
from psycopg_pool import AsyncConnectionPool

from app.core import Settings


def create_pool() -> AsyncConnectionPool:
    """Create the application connection pool without opening it."""
    conninfo = make_conninfo(
        host=Settings.DATABASE_HOST,
        port=Settings.DATABASE_PORT,
        dbname=Settings.DATABASE_NAME,
        user=Settings.DATABASE_USERNAME,
        password=Settings.DATABASE_PASSWORD,
    )
    return AsyncConnectionPool(
        conninfo=conninfo,
        min_size=1,
        max_size=10,
        open=False,
        kwargs={"row_factory": dict_row},
    )


async def get_connection(request: Request) -> AsyncIterator[AsyncConnection]:
    """Yield a pooled connection for the duration of a request."""
    pool: AsyncConnectionPool = request.app.state.db_pool
    async with pool.connection() as connection:
        yield connection
