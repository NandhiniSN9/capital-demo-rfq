"""Default health and readiness endpoints for the RFQ Intelligence Agent."""

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from BE.models.db import get_db
from BE.settings import get_settings
from BE.utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter(tags=["RFQ Default"])


@router.get("/")
def root():
    """Root endpoint returning app name and version."""
    settings = get_settings()
    return {"app_name": settings.APP_NAME, "version": settings.APP_VERSION}


@router.get("/health")
def health():
    """Liveness probe."""
    return {"status": "healthy"}


@router.get("/ready")
def ready(db: Session = Depends(get_db)):
    """Readiness probe — checks database connectivity."""
    try:
        db.execute(text("SELECT 1"))
        return {"status": "ready", "database": "connected"}
    except Exception:
        return {"status": "not_ready", "database": "disconnected"}
