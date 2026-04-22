"""SQLAlchemy ORM models for the RFQ Intelligence Agent.

Only includes tables relevant to the RFQ domain:
sessions, conversations, rfq_trades, bonds, firms, users,
wallet_share_snapshots, trace_data, token_consumption, error_logs.
"""

from databricks.sqlalchemy import TIMESTAMP
from sqlalchemy import (
    Boolean, Column, Date, DateTime, ForeignKey, Integer,
    Numeric, String, Time, Text, func,
)
from sqlalchemy.orm import DeclarativeBase, relationship


class Base(DeclarativeBase):
    """SQLAlchemy declarative base for all RFQ ORM models."""


class User(Base):
    __tablename__ = "users"

    user_id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    role = Column(String, nullable=False)
    firm_id = Column(String, ForeignKey("firms.firm_id"), nullable=False)
    desk = Column(String)
    is_active = Column(Boolean, default=True)
    created_at = Column(TIMESTAMP, server_default=func.now())

    firm = relationship("Firm", back_populates="users")
    rfq_trades = relationship("RFQTrade", back_populates="trader")
    wallet_snapshots = relationship("WalletShareSnapshot", back_populates="trader")


class Firm(Base):
    __tablename__ = "firms"

    firm_id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    firm_type = Column(String, nullable=False)
    sector = Column(String)
    region = Column(String)
    is_active = Column(Boolean, default=True)
    created_at = Column(TIMESTAMP, server_default=func.now())

    users = relationship("User", back_populates="firm")
    rfq_trades = relationship("RFQTrade", back_populates="counterparty_firm")
    wallet_snapshots = relationship("WalletShareSnapshot", back_populates="counterparty_firm")


class Bond(Base):
    __tablename__ = "bonds"

    bond_id = Column(String, primary_key=True)
    issuer = Column(String, nullable=False)
    ticker = Column(String, nullable=False)
    coupon = Column(Numeric(10, 4))
    maturity_date = Column(Date)
    asset_class = Column(String, nullable=False)
    currency = Column(String, default="USD")
    bond_display = Column(String)
    callable = Column(Boolean, default=False)
    product_subtype = Column(String)
    is_active = Column(Boolean, default=True)
    created_at = Column(TIMESTAMP, server_default=func.now())

    rfq_trades = relationship("RFQTrade", back_populates="bond")
    trace_records = relationship("TraceData", back_populates="bond")


class RFQTrade(Base):
    __tablename__ = "rfq_trades"

    rfq_id = Column(String, primary_key=True)
    trader_id = Column(String, ForeignKey("users.user_id"), nullable=False)
    bond_id = Column(String, ForeignKey("bonds.bond_id"), nullable=False)
    counterparty_id = Column(String, ForeignKey("firms.firm_id"), nullable=False)
    side = Column(String, nullable=False)
    notional = Column(Numeric(20, 2))
    spread_bps = Column(Numeric(10, 4))
    vs_mkt_bps = Column(Numeric(10, 4))
    venue = Column(String)
    status = Column(String, nullable=False)
    pnl = Column(Numeric(20, 2))
    response_time_ms = Column(Integer)
    execution_quality = Column(Numeric(5, 4))
    rfq_time = Column(TIMESTAMP, nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    trader = relationship("User", back_populates="rfq_trades")
    bond = relationship("Bond", back_populates="rfq_trades")
    counterparty_firm = relationship("Firm", back_populates="rfq_trades")


class TraceData(Base):
    __tablename__ = "trace_data"

    trace_id = Column(String, primary_key=True)
    bond_id = Column(String, ForeignKey("bonds.bond_id"), nullable=False)
    symbol = Column(String)
    issuer_name = Column(String)
    price = Column(Numeric(10, 4))
    yield_ = Column("yield", Numeric(10, 4))
    quantity = Column(Integer)
    trade_date = Column(Date)
    trade_time = Column(Time)
    product_subtype = Column(String)
    callable = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    bond = relationship("Bond", back_populates="trace_records")


class WalletShareSnapshot(Base):
    __tablename__ = "wallet_share_snapshots"

    snapshot_id = Column(String, primary_key=True)
    trader_id = Column(String, ForeignKey("users.user_id"), nullable=False)
    counterparty_id = Column(String, ForeignKey("firms.firm_id"), nullable=False)
    snapshot_date = Column(Date, nullable=False)
    win_rate_pct = Column(Numeric(10, 4))
    total_volume = Column(Numeric(20, 2))
    avg_spread_bps = Column(Numeric(10, 4))
    total_rfqs = Column(Integer)
    rfqs_won = Column(Integer)
    pnl_cumulative = Column(Numeric(20, 2))
    created_at = Column(TIMESTAMP, server_default=func.now())

    trader = relationship("User", back_populates="wallet_snapshots")
    counterparty_firm = relationship("Firm", back_populates="wallet_snapshots")


class SessionRfq(Base):
    __tablename__ = "sessions"

    session_id = Column(String, primary_key=True)
    chat_id = Column(String)
    user_id = Column(String, ForeignKey("users.user_id"), nullable=False)
    session_title = Column(String)
    agent_type = Column(String, nullable=False)
    simulation = Column(String, nullable=False)
    persona = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    user = relationship("User")
    conversations = relationship("Conversation", back_populates="session")


class Conversation(Base):
    __tablename__ = "conversations"

    conversation_id = Column(String, primary_key=True)
    session_id = Column(String, ForeignKey("sessions.session_id"), nullable=False)
    user_message = Column(String)
    agent_response = Column(String)
    response_status = Column(String, default="inprogress")
    is_active = Column(Boolean, default=True)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    session = relationship("SessionRfq", back_populates="conversations")


class TokenConsumption(Base):
    """Tracks LLM token usage per conversation turn."""

    __tablename__ = "token_consumption"

    token_id = Column(String, primary_key=True)
    conversation_id = Column(String, ForeignKey("conversations.conversation_id"), nullable=False)
    session_id = Column(String, ForeignKey("sessions.session_id"), nullable=False)
    usage_type = Column(String, nullable=False)
    model_name = Column(String, nullable=False)
    input_tokens = Column(Integer, nullable=False)
    output_tokens = Column(Integer, nullable=False)
    total_tokens = Column(Integer, nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    conversation = relationship("Conversation")
    session = relationship("SessionRfq")


class ErrorLog(Base):
    """Persists application errors for observability."""

    __tablename__ = "error_logs"

    error_id = Column(String, primary_key=True)
    session_id = Column(String)
    conversation_id = Column(String)
    user_id = Column(String)
    error_code = Column(String, nullable=False)
    error_type = Column(String, nullable=False)
    error_message = Column(String, nullable=False)
    stack_trace = Column(String)
    created_at = Column(TIMESTAMP, server_default=func.now())
