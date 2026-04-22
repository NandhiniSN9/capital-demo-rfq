"""Authentication context for populating audit columns.

This module provides a placeholder for user identity resolution. The
``get_current_user`` function currently returns a static default value
("system") and is designed to be replaced with a real authentication
mechanism (JWT, OAuth, Databricks workspace identity, etc.) when the
project integrates an auth layer.
"""


def get_current_user() -> str:
    """Return the identifier of the current authenticated user.

    Returns:
        A string representing the current user identity.
    """
    return "system"
