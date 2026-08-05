"""
Security utilities for VIDYASETU-AI PRO
Handles password hashing and verification
"""

import hashlib


def hash_password(password: str):

    return hashlib.sha256(password.encode()).hexdigest()


def verify_password(password: str, password_hash: str):

    return hashlib.sha256(password.encode()).hexdigest() == password_hash