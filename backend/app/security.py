# -*- coding: utf-8 -*-
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import Header, HTTPException

from app.config import settings


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def hash_password(password: str) -> str:
    password = password or ""
    salt = secrets.token_hex(16)
    iterations = 120_000
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), iterations)
    return f"pbkdf2_sha256${iterations}${salt}${dk.hex()}"


def verify_password(password: str, password_hash: str) -> bool:
    try:
        algo, iterations, salt, digest = password_hash.split("$", 3)
        if algo != "pbkdf2_sha256":
            return False
        candidate = hashlib.pbkdf2_hmac("sha256", (password or "").encode("utf-8"), salt.encode("utf-8"), int(iterations)).hex()
        return hmac.compare_digest(candidate, digest)
    except Exception:
        return False


def create_token(account_id: int, username: str, role: str) -> str:
    expire_at = _utc_now() + timedelta(minutes=settings.token_expire_minutes)
    payload = {
        "sub": username,
        "uid": account_id,
        "role": role,
        "exp": int(expire_at.timestamp()),
    }
    raw = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    data = base64.urlsafe_b64encode(raw).decode("utf-8").rstrip("=")
    signature = hmac.new(settings.secret_key.encode("utf-8"), data.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{data}.{signature}"


def decode_token(token: str) -> dict:
    try:
        data, signature = token.split(".", 1)
    except ValueError as exc:
        raise HTTPException(status_code=401, detail="Token 格式错误") from exc
    expected = hmac.new(settings.secret_key.encode("utf-8"), data.encode("utf-8"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(signature, expected):
        raise HTTPException(status_code=401, detail="Token 无效")
    padding = "=" * (-len(data) % 4)
    payload = json.loads(base64.urlsafe_b64decode((data + padding).encode("utf-8")).decode("utf-8"))
    if int(payload.get("exp", 0)) < int(_utc_now().timestamp()):
        raise HTTPException(status_code=401, detail="Token 已过期")
    return payload


def get_token_from_header(authorization: Optional[str]) -> str:
    if not authorization:
        raise HTTPException(status_code=401, detail="缺少 Authorization 头")
    parts = authorization.split(" ", 1)
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(status_code=401, detail="Authorization 格式应为 Bearer <token>")
    return parts[1]


def require_user(authorization: Optional[str] = Header(default=None)) -> dict:
    token = get_token_from_header(authorization)
    return decode_token(token)


def require_roles(*roles: str):
    def _dep(authorization: Optional[str] = Header(default=None)) -> dict:
        payload = require_user(authorization)
        if payload.get("role") not in roles:
            raise HTTPException(status_code=403, detail="当前账号无权执行该操作")
        return payload
    return _dep
