"""Data access layer for RFQ sessions and conversations."""

import uuid
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.exc import DatabaseError
from sqlalchemy.orm import Session as DBSession

from BE.models.database import Conversation, SessionRfq
from BE.utils.exceptions import DatabaseException
from BE.utils.logger import logger


class SessionRepository:
    """Repository for RFQ session and conversation database operations."""

    def __init__(self, db: DBSession):
        self.db = db
        self.session = db

    def get_session(self, session_id: str) -> SessionRfq | None:
        """Fetch an RFQ session by ID."""
        try:
            stmt = select(SessionRfq).where(
                SessionRfq.session_id == session_id,
                SessionRfq.is_active.is_(True),
            )
            return self.db.execute(stmt).scalar_one_or_none()
        except DatabaseError as e:
            logger.error(f"DB error fetching session={session_id}: {e}")
            raise DatabaseException() from e

    def create_session(
        self,
        session_id: str,
        user_id: str,
        simulation: str,
        persona: str,
        agent_type: str = "rfq",
        session_title: str | None = None,
    ) -> SessionRfq:
        """Insert a new RFQ session row."""
        try:
            now = datetime.now(timezone.utc)
            session = SessionRfq(
                session_id=session_id,
                chat_id=session_id,
                user_id=user_id,
                session_title=session_title,
                agent_type=agent_type,
                simulation=simulation or "",
                persona=persona or "",
                is_active=True,
                created_at=now,
                updated_at=now,
            )
            self.db.add(session)
            self.db.flush()
            return session
        except DatabaseError as e:
            logger.error(f"DB error creating session: {e}")
            raise DatabaseException() from e

    def create_conversation(
        self,
        conversation_id: str,
        session_id: str,
        user_message: str,
    ) -> Conversation:
        """Insert a new conversation row with status=inprogress."""
        try:
            now = datetime.now(timezone.utc)
            conversation = Conversation(
                conversation_id=conversation_id,
                session_id=session_id,
                user_message=user_message,
                agent_response=None,
                response_status="inprogress",
                is_active=True,
                created_at=now,
                updated_at=now,
            )
            self.db.add(conversation)
            self.db.flush()
            return conversation
        except DatabaseError as e:
            logger.error(f"DB error creating conversation={conversation_id}: {e}")
            raise DatabaseException() from e

    def get_conversations_by_session(self, session_id: str) -> list[Conversation]:
        """Fetch all conversations for a session, ordered chronologically."""
        try:
            stmt = (
                select(Conversation)
                .where(
                    Conversation.session_id == session_id,
                    Conversation.is_active.is_(True),
                )
                .order_by(Conversation.created_at.asc())
            )
            return list(self.db.execute(stmt).scalars().all())
        except DatabaseError as e:
            logger.error(f"DB error fetching conversations for session={session_id}: {e}")
            raise DatabaseException() from e

    def get_conversation(self, conversation_id: str) -> Conversation | None:
        """Fetch a single conversation by ID."""
        try:
            stmt = (
                select(Conversation)
                .where(
                    Conversation.conversation_id == conversation_id,
                    Conversation.is_active.is_(True),
                )
                .limit(1)
            )
            return self.db.execute(stmt).scalars().first()
        except DatabaseError as e:
            logger.error(f"DB error fetching conversation={conversation_id}: {e}")
            raise DatabaseException() from e
