
from contextlib import asynccontextmanager
from typing import Any, AsyncGenerator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import create_pool
from app.routers import health_router, profiles_router
from app.core import Settings


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, Any]:
    pool = create_pool()
    await pool.open()
    await pool.wait()
    app.state.db_pool = pool
    try:
        yield
    finally:
        await pool.close()


app = FastAPI(
    title="GiftPresent API",
    description="API for managing gift lists and discovering gift ideas.",
    version="0.1.0",
    lifespan=lifespan,
)

app.include_router(health_router)
app.include_router(profiles_router)

if Settings.FRONTEND_URL:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[Settings.FRONTEND_URL.rstrip("/")],
        allow_methods=["GET", "PATCH"],
        allow_headers=["Authorization", "Content-Type"],
    )
