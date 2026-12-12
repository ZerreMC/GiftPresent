"""
Start application module.
"""

from uvicorn import run

from app.core import Settings

if __name__ == '__main__':
    run(
        app='app.app:app',
        host=Settings.APPLICATION_HOST,
        port=Settings.APPLICATION_PORT,
        log_level=Settings.APPLICATION_LOG_LEVEL,
        reload=True,
        reload_delay=2,
    )
