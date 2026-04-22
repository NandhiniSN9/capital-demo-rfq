"""Pydantic models for RFQ API request/response schemas."""

from pydantic import BaseModel, ConfigDict, Field

# ── Performance Response Models ──


class MetricCard(BaseModel):
    """Single KPI card in the performance overview."""

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    label: str
    value: float
    unit: str
    delta: float
    delta_label: str = Field("vs last week", alias="deltaLabel")
    trend: str
    format: str


class WinRateTrendPoint(BaseModel):
    """Single data point in the 30-day win rate trend."""

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    date: str
    win_rate: float = Field(..., alias="winRate")


class ScatterDataPoint(BaseModel):
    """Single point in the spread vs market scatter plot."""

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    trade_id: str = Field(..., alias="tradeId")
    spread_vs_market: float = Field(..., alias="spreadVsMarket")
    trade_outcome_score: float = Field(..., alias="tradeOutcomeScore")
    notional: float
    status: str
    security: str
    counterparty: str


class PerformanceResponse(BaseModel):
    """Full response for GET /performance."""

    model_config = ConfigDict(populate_by_name=True)

    status: str = "success"
    timestamp: str
    trader_id: str
    date: str
    metrics: list[MetricCard]
    win_rate_trend: list[WinRateTrendPoint] = Field(..., alias="winRateTrend")
    scatter_data: list[ScatterDataPoint] = Field(..., alias="scatterData")


# ── Trade Blotter Models ──


class TradeBlotterFilters(BaseModel):
    status: list[str] | None = None
    asset_class: list[str] | None = None


class TradeBlotterSort(BaseModel):
    field: str = "time"
    direction: str = "desc"


class TradeBlotterRequest(BaseModel):
    trader_id: str
    search: str | None = None
    filters: TradeBlotterFilters | None = None
    sort: TradeBlotterSort | None = None


class SecurityInfo(BaseModel):
    bond_display: str
    bond_id: str
    asset_class: str


class NotionalInfo(BaseModel):
    value: float
    display: str


class VsMktInfo(BaseModel):
    value: float
    direction: str


class CounterpartyInfo(BaseModel):
    firm_id: str
    name: str


class PnlInfo(BaseModel):
    value: float
    display: str


class Trade(BaseModel):
    rfq_id: str
    time: str
    security: SecurityInfo
    side: str
    notional: NotionalInfo
    spread: float
    vs_mkt: VsMktInfo
    counterparty: CounterpartyInfo
    venue: str
    status: str
    pnl: PnlInfo


class FiltersApplied(BaseModel):
    status: list[str] | None = None
    asset_class: list[str] | None = None


class TradeBlotterResponse(BaseModel):
    status: str = "success"
    timestamp: str
    trader_id: str
    search_applied: str | None = None
    filters_applied: FiltersApplied | None = None
    total_count: int
    trades: list[Trade]


# ── Session Models ──

VALID_INTELLIGENCE = {"rfq"}
VALID_PERSONAS = {"sales_trader", "credit_trader", "portfolio_manager", "buyside_trader"}
VALID_SIMULATIONS = {"Pre-Market Preparation", "Post-Trade Analysis", "Client Review", "Axes Optimization"}
VALID_AGENT_TYPES = {"deal", "rfq"}


class SessionRequest(BaseModel):
    session_id: str | None = None
    user_id: str
    intelligence: str
    user_persona: str
    simulation: str
    session_title: str | None = None
    agent_type: str = "rfq"
    chat_message: str | None = None


class SessionAckResponse(BaseModel):
    status: str = "success"
    session_id: str
    conversation_id: str
    response_status: str = "InProgress"
    timestamp: str


class ConversationResponse(BaseModel):
    session_id: str
    conversation_id: str
    user_message: str | None = None
    response_message: str | dict | None = None
    response_status: str
    timestamp: str


class ConversationListResponse(BaseModel):
    status: str = "success"
    session_id: str
    conversations: list[ConversationResponse]
