"""
Health check endpoints.
"""

from fastapi import APIRouter, status

router = APIRouter(tags=["Health"])


@router.get(
    "/health",
    summary="Health check",
    description="Check whether the API is running.",
    status_code=status.HTTP_200_OK,
)
async def health_check() -> dict[str, str]:
    return {"status": "ok"}