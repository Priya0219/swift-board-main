from __future__ import annotations

import base64
import hashlib

from cryptography.fernet import Fernet

from app.core.config import settings


def _get_fernet() -> Fernet:
    """Derive a valid 32-byte Fernet key from the app SECRET_KEY using SHA-256."""
    key_bytes = hashlib.sha256(settings.secret_key.encode()).digest()
    fernet_key = base64.urlsafe_b64encode(key_bytes)
    return Fernet(fernet_key)


def encrypt(plain_text: str) -> str:
    """Encrypt a string and return a URL-safe base64 token."""
    if not plain_text:
        return plain_text
    return _get_fernet().encrypt(plain_text.encode()).decode()


def decrypt(cipher_text: str) -> str:
    """Decrypt a Fernet token and return the original string."""
    if not cipher_text:
        return cipher_text
    try:
        return _get_fernet().decrypt(cipher_text.encode()).decode()
    except Exception:
        # Return as-is if already plain text (backward compatibility)
        return cipher_text
