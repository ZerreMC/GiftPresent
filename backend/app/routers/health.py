"""
Health check endpoints.
"""

from fastapi import APIRouter, Depends, status
from psycopg import AsyncConnection

from app.database import get_connection

router = APIRouter(tags=["Health"])


@router.get(
    "/health",
    summary="Health check",
    description="Check whether the API is running.",
    status_code=status.HTTP_200_OK,
)
async def health_check() -> dict[str, str]:
    return {"status": "ok"}


@router.get(
    "/health/ready",
    summary="Readiness check",
    description="Check whether the API can reach PostgreSQL.",
    status_code=status.HTTP_200_OK,
)
async def readiness_check(
    connection: AsyncConnection = Depends(get_connection),
) -> dict[str, str]:
    async with connection.cursor() as cursor:
        await cursor.execute("SELECT 1")
        await cursor.fetchone()
    return {"status": "ok", "database": "ok"}
