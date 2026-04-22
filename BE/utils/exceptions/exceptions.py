"""Custom exception classes for the RFQ Intelligence Agent."""


class RFQDashboardException(Exception):
    """Base exception for the RFQ Dashboard application."""

    def __init__(self, message: str, error_code: str, status_code: int = 500):
        self.message = message
        self.error_code = error_code
        self.status_code = status_code
        super().__init__(self.message)


class InvalidParamsException(RFQDashboardException):
    """Raised when request parameters are invalid."""

    def __init__(self, message: str):
        super().__init__(message=message, error_code="INVALID_PARAMS", status_code=400)


class TraderNotFoundException(RFQDashboardException):
    """Raised when a trader is not found."""

    def __init__(self, trader_id: str):
        super().__init__(
            message=f"Trader not found: {trader_id}",
            error_code="TRADER_NOT_FOUND",
            status_code=400,
        )


class RFQSessionNotFoundException(RFQDashboardException):
    """Raised when an RFQ session is not found."""

    def __init__(self, session_id: str):
        super().__init__(
            message=f"Session not found: {session_id}",
            error_code="SESSION_NOT_FOUND",
            status_code=400,
        )


class ConversationNotFoundException(RFQDashboardException):
    """Raised when a conversation is not found."""

    def __init__(self, conversation_id: str):
        super().__init__(
            message=f"Conversation not found: {conversation_id}",
            error_code="CONVERSATION_NOT_FOUND",
            status_code=400,
        )


class DatabaseException(RFQDashboardException):
    """Raised when a database operation fails."""

    def __init__(self, message: str = "A database error occurred — please try again later"):
        super().__init__(
            message=message,
            error_code="DATABASE_ERROR",
            status_code=503,
        )
