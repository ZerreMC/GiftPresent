from app.routers.people import router as people_router

from .health import router as health_router
from .profiles import router as profiles_router

__all__ = ['health_router', 'people_router', 'profiles_router']
