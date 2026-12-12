"""FastAPI application factory and lifecycle."""

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core import Settings
from app.database import create_pool
from app.routers import (
    catalogs_router,
    health_router,
    people_router,
    preferences_router,
    profiles_router,
)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, Any]:
    """Open the database pool for the app lifetime."""
    pool = create_pool()
    await pool.open()
    await pool.wait()
    app.state.db_pool = pool
    try:
        yield
    finally:
        await pool.close()


app = FastAPI(
    title='GiftPresent API',
    description='API for managing gift lists and discovering gift ideas.',
    version='0.1.0',
    lifespan=lifespan,
)

_allowed_origins = [
    origin.strip().rstrip("/")
    for origin in (Settings.FRONTEND_URL or "").split(",")
    if origin.strip()
]

if _allowed_origins or Settings.FRONTEND_ORIGIN_REGEX:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=_allowed_origins,
        allow_origin_regex=Settings.FRONTEND_ORIGIN_REGEX,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
    )

app.include_router(people_router)
app.include_router(preferences_router)
app.include_router(catalogs_router)
app.include_router(health_router)
app.include_router(profiles_router)