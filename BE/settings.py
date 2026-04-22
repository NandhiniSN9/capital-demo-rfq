"""Application settings and constants for the RFQ Intelligence Agent."""

from functools import lru_cache

from pydantic import ConfigDict
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    model_config = ConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    APP_NAME: str = "RFQ Intelligence Agent — KPI Dashboard API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # CORS
    CORS_ORIGINS: str = "*"

    # Databricks Model Serving
    DATABRICKS_HOST: str = ""
    DATABRICKS_TOKEN: str = ""
    DATABRICKS_SERVING_ENDPOINT: str = "rfq-intelligence-agent"

    # Databricks SQL / Unity Catalog connection
    DATABRICKS_SQL_HTTP_PATH: str = ""
    DATABRICKS_CATALOG: str = "main"
    DATABRICKS_SCHEMA: str = ""

    # Application
    log_level: str = "INFO"


@lru_cache
def get_settings() -> Settings:
    """Return cached settings singleton."""
    return Settings()


# ── Constants ──

# KPI metric labels
KPI_WIN_RATE = "Win Rate"
KPI_TOTAL_PNL = "Total P&L"
KPI_AVG_SPREAD = "Avg Spread"
KPI_TOTAL_VOLUME = "Total Volume"
KPI_AVG_RESPONSE = "Avg Response"
KPI_HIT_RATIO = "Hit Ratio"

# Win rate trend lookback days
WIN_RATE_TREND_DAYS = 30

# Week-over-week comparison days
WOW_COMPARISON_DAYS = 7

# Default sort field for trade blotter
DEFAULT_SORT_FIELD = "time"
DEFAULT_SORT_DIRECTION = "desc"

# Default result limits
SCATTER_DATA_LIMIT = 500
BLOTTER_DEFAULT_LIMIT = 500
