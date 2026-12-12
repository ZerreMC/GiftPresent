
from contextlib import asynccontextmanager
from typing import Any, AsyncGenerator

from fastapi import FastAPI

from app.routers import health_router


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, Any]:
    yield


app = FastAPI(
    title="GiftPresent API",
    description="API for managing gift lists and discovering gift ideas.",
    version="0.1.0",
    lifespan=lifespan,
)

app.include_router(health_router)