from app.routers.catalogs import router as catalogs_router
from app.routers.people import router as people_router
from app.routers.preferences import router as preferences_router

from .health import router as health_router
from .profiles import router as profiles_router

__all__ = [
    'catalogs_router',
    'health_router',
    'people_router',
    'preferences_router',
    'profiles_router',
]
