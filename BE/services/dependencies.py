"""Dependency injection configuration for the RFQ Intelligence Agent."""

from sqlalchemy.orm import Session

from BE.client.databricks_client import DatabricksClient
from BE.services.blotter_service import BlotterService
from BE.services.performance_service import PerformanceService
from BE.services.session_service import SessionService


def get_performance_service(db: Session) -> PerformanceService:
    """Create a PerformanceService instance with the given DB session."""
    return PerformanceService(db)


def get_blotter_service(db: Session) -> BlotterService:
    """Create a BlotterService instance with the given DB session."""
    return BlotterService(db)


def get_rfq_session_service(db: Session) -> SessionService:
    """Create a SessionService instance with the given DB session and Databricks client."""
    return SessionService(db, DatabricksClient())
