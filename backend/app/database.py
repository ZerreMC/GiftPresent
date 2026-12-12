"""PostgreSQL connection pool and request-scoped connection dependency."""

from collections.abc import AsyncIterator
from urllib.parse import urlsplit

from fastapi import Request
from psycopg import AsyncConnection
from psycopg.conninfo import make_conninfo
from psycopg.rows import dict_row
from psycopg_pool import AsyncConnectionPool

from app.core import Settings


def create_pool() -> AsyncConnectionPool:
    """Create the application connection pool without opening it."""
    if Settings.DATABASE_URL:
        # Supabase CLI exports DB_URL with the local PostgreSQL connection
        # details. Keep it as a URL; psycopg parses and safely handles it.
        parsed_url = urlsplit(Settings.DATABASE_URL)
        if parsed_url.scheme not in {"postgres", "postgresql"}:
            raise ValueError("DATABASE_URL must use postgres:// or postgresql://")
        conninfo = Settings.DATABASE_URL
    else:
        required = {
            "DATABASE_USERNAME": Settings.DATABASE_USERNAME,
            "DATABASE_PASSWORD": Settings.DATABASE_PASSWORD,
            "DATABASE_HOST": Settings.DATABASE_HOST,
            "DATABASE_PORT": Settings.DATABASE_PORT,
            "DATABASE_NAME": Settings.DATABASE_NAME,
        }
        missing = [name for name, value in required.items() if value is None]
        if missing:
            raise RuntimeError(
                "Database configuration is incomplete; set DATABASE_URL or: "
                + ", ".join(missing)
            )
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
        # prepare_threshold=None: server-side prepared statements break with
        # Supabase's transaction pooler (port 6543), required on Vercel (IPv4).
        kwargs={"row_factory": dict_row, "prepare_threshold": None},
    )


async def get_connection(request: Request) -> AsyncIterator[AsyncConnection]:
    """Yield a pooled connection for the duration of a request."""
    pool: AsyncConnectionPool = request.app.state.db_pool
    async with pool.connection() as connection:
        yield connection
