"""Business logic for the RFQ session endpoint."""

from __future__ import annotations

import asyncio
import json as _json
import os
import sys
import uuid
from collections.abc import AsyncGenerator
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from sqlalchemy.orm import Session as DBSession

# Add Agent - Code to sys.path at module level
_agent_code_dir = str(Path(__file__).parent.parent.parent / "Agent - Code")
if _agent_code_dir not in sys.path:
    sys.path.insert(0, _agent_code_dir)

from BE.client.databricks_client import DatabricksClient
from BE.models.schemas import (
    VALID_AGENT_TYPES,
    VALID_INTELLIGENCE,
    VALID_PERSONAS,
    ConversationListResponse,
    ConversationResponse,
    SessionAckResponse,
    SessionRequest,
)
from BE.repositories.session_repository import SessionRepository
from BE.utils.exceptions import (
    ConversationNotFoundException,
    InvalidParamsException,
    RFQSessionNotFoundException,
)
from BE.utils.logger import logger

DEFAULT_MESSAGE_TEMPLATE = "Provide initial {simulation} insights for {persona}"


class SessionService:
    """Orchestrates session creation, conversation insert, and Databricks trigger."""

    def __init__(self, db: DBSession, databricks_client: DatabricksClient):
        self.repo = SessionRepository(db)
        self.db = db
        self.databricks_client = databricks_client

    def handle_session_request(self, request: SessionRequest) -> SessionAckResponse:
        """Process a POST /session request — create or continue session."""
        self._validate_request(request)
        is_new_session = request.session_id is None

        if is_new_session:
            session_id, conversation_id, resolved_message = self._create_new_session(request)
        else:
            session_id, conversation_id = self._continue_session(request)
            resolved_message = request.chat_message

        databricks_payload = self._build_databricks_payload(
            session_id=session_id,
            conversation_id=conversation_id,
            request=request,
            is_new_session=is_new_session,
            chat_message=resolved_message,
        )

        # Run the agent in-process (background thread) instead of calling the serving endpoint
        import threading

        def _run_agent_in_background():
            try:
                import asyncio
                import json as _json

                from pathlib import Path

                # Ensure env vars for agent
                from BE.settings import get_settings
                s = get_settings()
                os.environ.setdefault("DATABRICKS_HOST", s.DATABRICKS_HOST)
                os.environ.setdefault("DATABRICKS_CATALOG", s.DATABRICKS_CATALOG)
                os.environ.setdefault("DATABRICKS_SCHEMA", s.DATABRICKS_SCHEMA)

                from agents.rtq_agent import RTQAgent
                from models.rtq_models import RFQAgentRequest
                from repositories.genie_repository import GenieRepository

                # Map persona labels to internal keys (same as Agent/main.py _PERSONA_MAP)
                _PERSONA_MAP = {
                    "credit_trader": "credit_trader",
                    "credit_trader_sell": "credit_trader",
                    "sales_trader": "sales_trader",
                    "sales_trader_sell": "sales_trader",
                    "portfolio_manager": "portfolio_manager",
                    "portfolio_manager_buy": "portfolio_manager",
                    "trader_buy": "buy_side_trader",
                    "buy_side_trader": "buy_side_trader",
                    "buyside_trader": "buy_side_trader",
                    "desk_head": "desk_head",
                }
                mapped_persona = _PERSONA_MAP.get(request.user_persona, request.user_persona)

                rfq_request = RFQAgentRequest(
                    conversation_id=conversation_id,
                    session_id=session_id,
                    user_id=request.user_id,
                    persona=mapped_persona,
                    simulation=request.simulation,
                    user_message=resolved_message or "",
                    conversation_history=[],
                )

                agent = RTQAgent(genie_repo=GenieRepository())
                loop = asyncio.new_event_loop()
                response = loop.run_until_complete(agent.run(rfq_request))
                loop.close()

                # Persist the response
                from BE.models.db import get_engine
                from sqlalchemy.orm import sessionmaker
                from BE.models.database import Conversation
                engine = get_engine()
                Session = sessionmaker(bind=engine)
                db_session = Session()
                try:
                    conv = db_session.query(Conversation).filter(
                        Conversation.conversation_id == conversation_id
                    ).first()
                    if conv:
                        conv.agent_response = _json.dumps(response.agent_response.model_dump(), default=str)
                        conv.response_status = "completed"
                        db_session.commit()
                except Exception as db_exc:
                    logger.error("Failed to persist agent response: %s", str(db_exc))
                    db_session.rollback()
                finally:
                    db_session.close()

            except Exception as exc:
                logger.error("In-process agent failed: %s", str(exc), exc_info=True)
                # Mark conversation as failed
                try:
                    from BE.models.db import get_engine
                    from sqlalchemy.orm import sessionmaker
                    from BE.models.database import Conversation
                    engine = get_engine()
                    Session = sessionmaker(bind=engine)
                    db_session = Session()
                    conv = db_session.query(Conversation).filter(
                        Conversation.conversation_id == conversation_id
                    ).first()
                    if conv:
                        conv.response_status = "failed"
                        db_session.commit()
                    db_session.close()
                except Exception:
                    pass

        threading.Thread(target=_run_agent_in_background, daemon=True).start()

        logger.info(
            f"Session request processed: session_id={session_id}, "
            f"conversation_id={conversation_id}, new_session={is_new_session}"
        )

        return SessionAckResponse(
            status="success",
            session_id=session_id,
            conversation_id=conversation_id,
            response_status="InProgress",
            timestamp=datetime.now(timezone.utc).isoformat(),
        )

    async def _run_agent_stream(
        self, session_id: str, conversation_id: str, request: SessionRequest, resolved_message: str,
    ) -> AsyncGenerator[str, None]:
        """Run the RFQ agent and yield SSE events for each step."""
        try:
            from BE.settings import get_settings
            s = get_settings()
            os.environ.setdefault("DATABRICKS_HOST", s.DATABRICKS_HOST)
            os.environ.setdefault("DATABRICKS_CATALOG", s.DATABRICKS_CATALOG)
            os.environ.setdefault("DATABRICKS_SCHEMA", s.DATABRICKS_SCHEMA)

            from agents.rtq_agent import RTQAgent
            from models.rtq_models import RFQAgentRequest
            from repositories.genie_repository import GenieRepository

            # Map persona labels to internal keys (same as non-streaming path)
            _PERSONA_MAP = {
                "credit_trader": "credit_trader",
                "credit_trader_sell": "credit_trader",
                "sales_trader": "sales_trader",
                "sales_trader_sell": "sales_trader",
                "portfolio_manager": "portfolio_manager",
                "portfolio_manager_buy": "portfolio_manager",
                "trader_buy": "buy_side_trader",
                "buy_side_trader": "buy_side_trader",
                "buyside_trader": "buy_side_trader",
                "desk_head": "desk_head",
            }
            mapped_persona = _PERSONA_MAP.get(request.user_persona, request.user_persona)

            rfq_request = RFQAgentRequest(
                conversation_id=conversation_id,
                session_id=session_id,
                user_id=request.user_id,
                persona=mapped_persona,
                simulation=request.simulation,
                user_message=resolved_message or "",
                conversation_history=[],
            )

            agent = RTQAgent(genie_repo=GenieRepository())

            async for event in agent.run_stream(rfq_request):
                if event.get("type") == "done":
                    # Persist the response
                    try:
                        from BE.models.db import get_engine
                        from sqlalchemy.orm import sessionmaker as sa_sessionmaker
                        from BE.models.database import Conversation
                        engine = get_engine()
                        DBSessionFactory = sa_sessionmaker(bind=engine)
                        db_session = DBSessionFactory()
                        try:
                            conv = db_session.query(Conversation).filter(
                                Conversation.conversation_id == conversation_id
                            ).first()
                            if conv:
                                agent_data = event.get("data", {})
                                conv.agent_response = _json.dumps(
                                    agent_data.get("agent_response", agent_data), default=str
                                )
                                conv.response_status = "completed"
                                db_session.commit()
                        except Exception as db_exc:
                            logger.error("Failed to persist agent response: %s", str(db_exc))
                            db_session.rollback()
                        finally:
                            db_session.close()
                    except Exception as persist_exc:
                        logger.error("Failed to persist streamed response: %s", str(persist_exc))

                    # Emit done event with full payload
                    done_event = {
                        "type": "done",
                        "session_id": session_id,
                        "conversation_id": conversation_id,
                        "data": event.get("data", {}),
                    }
                    yield f"data: {_json.dumps(done_event, default=str)}\n\n"
                else:
                    evt_type = event.get("type", "step")
                    if evt_type == "token":
                        # Stream token content for progressive text display
                        token_event = {
                            "type": "token",
                            "content": event.get("content", ""),
                            "session_id": session_id,
                            "conversation_id": conversation_id,
                        }
                        yield f"data: {_json.dumps(token_event, default=str)}\n\n"
                    else:
                        # Emit step event
                        step_event = {
                            "type": evt_type,
                            "step": event.get("step", ""),
                            "message": event.get("message", ""),
                            "session_id": session_id,
                            "conversation_id": conversation_id,
                        }
                        yield f"data: {_json.dumps(step_event, default=str)}\n\n"

        except Exception as exc:
            logger.error("Stream agent failed: %s", str(exc), exc_info=True)
            # Mark conversation as failed
            try:
                from BE.models.db import get_engine
                from sqlalchemy.orm import sessionmaker as sa_sessionmaker
                from BE.models.database import Conversation
                engine = get_engine()
                DBSessionFactory = sa_sessionmaker(bind=engine)
                db_session = DBSessionFactory()
                conv = db_session.query(Conversation).filter(
                    Conversation.conversation_id == conversation_id
                ).first()
                if conv:
                    conv.response_status = "failed"
                    db_session.commit()
                db_session.close()
            except Exception:
                pass
            yield f"data: {_json.dumps({'type': 'error', 'message': str(exc)[:500], 'session_id': session_id, 'conversation_id': conversation_id})}\n\n"

    async def handle_session_stream(self, request: SessionRequest) -> AsyncGenerator[str, None]:
        """SSE streaming handler — creates/continues session, then streams agent events."""
        self._validate_request(request)
        is_new_session = request.session_id is None

        if is_new_session:
            session_id, conversation_id, resolved_message = self._create_new_session(request)
        else:
            session_id, conversation_id = self._continue_session(request)
            resolved_message = request.chat_message

        # Emit session ack as first event
        ack = {
            "type": "session_ack",
            "session_id": session_id,
            "conversation_id": conversation_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
        yield f"data: {_json.dumps(ack)}\n\n"

        # Stream agent events
        async for event in self._run_agent_stream(session_id, conversation_id, request, resolved_message):
            yield event

    def _validate_request(self, request: SessionRequest) -> None:
        """Validate all enum fields in the request."""
        if not request.user_id or not request.user_id.strip():
            raise InvalidParamsException("user_id is required")
        if request.intelligence not in VALID_INTELLIGENCE:
            raise InvalidParamsException(
                f"Invalid intelligence: {request.intelligence}. Valid values: {VALID_INTELLIGENCE}"
            )
        if request.user_persona not in VALID_PERSONAS:
            raise InvalidParamsException(
                f"Invalid user_persona: {request.user_persona}. Valid values: {VALID_PERSONAS}"
            )
        if not request.simulation or not request.simulation.strip():
            raise InvalidParamsException("simulation is required")
        if request.agent_type not in VALID_AGENT_TYPES:
            raise InvalidParamsException(
                f"Invalid agent_type: {request.agent_type}. Valid values: {VALID_AGENT_TYPES}"
            )
        if request.session_id and (not request.chat_message or not request.chat_message.strip()):
            raise InvalidParamsException("chat_message is required when continuing a session")

    def _create_new_session(self, request: SessionRequest) -> tuple[str, str, str]:
        """Create a new session and its first conversation row."""
        now = datetime.now(timezone.utc)
        session_id = f"sess_{now.strftime('%Y%m%d')}_{uuid.uuid4().hex[:8]}"
        conversation_id = f"cnv_{now.strftime('%Y%m%d')}_{uuid.uuid4().hex[:8]}"

        chat_message = request.chat_message
        if not chat_message or not chat_message.strip():
            chat_message = DEFAULT_MESSAGE_TEMPLATE.format(
                simulation=request.simulation,
                persona=request.user_persona,
            )

        self.repo.create_session(
            session_id=session_id,
            user_id=request.user_id,
            simulation=request.simulation,
            persona=request.user_persona,
            agent_type=request.agent_type,
            session_title=request.session_title,
        )
        self.repo.create_conversation(
            conversation_id=conversation_id,
            session_id=session_id,
            user_message=chat_message,
        )
        self.db.commit()
        return session_id, conversation_id, chat_message

    def _continue_session(self, request: SessionRequest) -> tuple[str, str]:
        """Add a conversation to an existing session."""
        session = self.repo.get_session(request.session_id)
        if not session:
            raise RFQSessionNotFoundException(request.session_id)

        now = datetime.now(timezone.utc)
        conversation_id = f"cnv_{now.strftime('%Y%m%d')}_{uuid.uuid4().hex[:8]}"
        self.repo.create_conversation(
            conversation_id=conversation_id,
            session_id=request.session_id,
            user_message=request.chat_message,
        )
        self.db.commit()
        return request.session_id, conversation_id

    @staticmethod
    def _build_databricks_payload(
        session_id: str,
        conversation_id: str,
        request: SessionRequest,
        is_new_session: bool,
        chat_message: str,
    ) -> dict:
        """Build the payload to send to the Databricks serving endpoint."""
        return {
            "dataframe_records": [{
                "agent_type": "rfq",
                "conversation_id": conversation_id,
                "session_id": session_id,
                "user_id": request.user_id,
                "user_message": chat_message or "",
                "persona": request.user_persona,
                "simulation": request.simulation,
                "analyst_type": "",
                "scenario_type": "",
                "chat_id": "",
            }]
        }

    def get_session_conversations(self, session_id: str) -> ConversationListResponse:
        """Fetch full conversation history for a session."""
        session = self.repo.get_session(session_id)
        if not session:
            raise RFQSessionNotFoundException(session_id)

        conversations = self.repo.get_conversations_by_session(session_id)
        items = [self._map_conversation(conv) for conv in conversations]

        logger.info(f"Session history fetched: session_id={session_id}, conversations={len(items)}")

        return ConversationListResponse(
            status="success",
            session_id=session_id,
            conversations=items,
        )

    def poll_conversation(self, conversation_id: str) -> ConversationResponse:
        """Poll a single conversation for its response status."""
        conv = self.repo.get_conversation(conversation_id)
        if not conv:
            raise ConversationNotFoundException(conversation_id)

        logger.info(f"Conversation polled: conversation_id={conversation_id}, status={conv.response_status}")
        return self._map_conversation(conv)

    @staticmethod
    def _map_conversation(conv) -> ConversationResponse:
        """Map a Conversation ORM object to a flat ConversationResponse."""
        import json as _json

        status_map = {
            "inprogress": "InProgress", "in_progress": "InProgress",
            "completed": "Completed", "failed": "Failed",
        }
        response_status = status_map.get(conv.response_status, conv.response_status)

        timestamp = ""
        if conv.created_at:
            timestamp = conv.created_at.isoformat()
            if not timestamp.endswith("Z"):
                timestamp += "Z"

        raw = conv.agent_response
        response_payload = None
        if raw:
            try:
                parsed = _json.loads(raw) if isinstance(raw, str) else raw
                if isinstance(parsed, dict) and "predictions" in parsed:
                    predictions = parsed["predictions"]
                    if isinstance(predictions, list) and len(predictions) > 0:
                        response_payload = predictions[0].get("agent_response")
                if response_payload is None:
                    response_payload = parsed
            except Exception:
                response_payload = raw

        return ConversationResponse(
            session_id=conv.session_id,
            conversation_id=conv.conversation_id,
            user_message=conv.user_message,
            response_message=response_payload,
            response_status=response_status,
            timestamp=timestamp,
        )
