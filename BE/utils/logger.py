"""Centralized logging configuration for the RFQ Intelligence Agent."""

import logging
import sys

LOG_FORMAT = "%(asctime)s | %(levelname)-8s | %(name)s | %(filename)s:%(lineno)d | %(message)s"


def get_logger(name: str) -> logging.Logger:
    """Return a logger configured with plain text output."""
    _logger = logging.getLogger(name)
    if not _logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        handler.setFormatter(logging.Formatter(LOG_FORMAT))
        _logger.addHandler(handler)
    try:
        from BE.settings import get_settings
        _logger.setLevel(get_settings().log_level.upper())
    except Exception:
        _logger.setLevel(logging.INFO)
    return _logger


def setup_logger(name: str = "rfq_dashboard", level: int = logging.INFO) -> logging.Logger:
    """Create and configure a logger instance."""
    _logger = logging.getLogger(name)
    if not _logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        handler.setFormatter(logging.Formatter(LOG_FORMAT))
        _logger.addHandler(handler)
        _logger.setLevel(level)
    return _logger


# Reduce noise from third-party libraries
logging.getLogger("httpx").setLevel(logging.WARNING)
logging.getLogger("databricks").setLevel(logging.WARNING)

logger = setup_logger()
