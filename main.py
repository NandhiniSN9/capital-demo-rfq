"""Databricks App entry point — FastAPI serving RFQ Intelligence Agent API + React frontend."""

import logging
import os
from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Warm up DB connection at startup so first request isn't slow."""
    logger.info("[STARTUP] Initializing database engine...")
    try:
        from BE.models.db import get_engine
        from sqlalchemy import text
        engine = get_engine()
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info("[STARTUP] Database connection verified successfully")
    except Exception as e:
        logger.error("[STARTUP] Database warmup failed: %s", str(e))
    yield


from BE.routes import blotter, default, performance, session

app = FastAPI(title="RFQ Intelligence Agent", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global exception handler for RFQ exceptions
from BE.utils.exceptions.exceptions import RFQDashboardException


@app.exception_handler(RFQDashboardException)
async def rfq_exception_handler(request, exc: RFQDashboardException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error_code": exc.error_code, "message": exc.message},
    )

# RFQ API routes
app.include_router(default.router, prefix="/api")
app.include_router(blotter.router, prefix="/api/v1")
app.include_router(performance.router, prefix="/api/v1")
app.include_router(session.router, prefix="/api/v1")

# Serve React frontend static files
_rfq_static_dir = os.path.join(os.path.dirname(__file__), "BE", "static", "rfq")

if os.path.exists(_rfq_static_dir):
    _assets_dir = os.path.join(_rfq_static_dir, "assets")
    if os.path.exists(_assets_dir):
        # Serve assets at /rfq/assets to match the Vite build output (base: '/rfq/')
        app.mount("/rfq/assets", StaticFiles(directory=_assets_dir), name="rfq-assets")

    @app.get("/")
    def root_page():
        """Redirect root to /rfq/ so React Router (basename='/rfq') picks up the route."""
        return RedirectResponse(url="/rfq/", status_code=302)

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        """Catch-all: return index.html for any non-API route so the SPA handles client-side routing on reload."""
        return FileResponse(os.path.join(_rfq_static_dir, "index.html"))
else:
    @app.get("/")
    def root_fallback():
        return {"app": "RFQ Intelligence Agent", "status": "running"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
