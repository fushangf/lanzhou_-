# -*- coding: utf-8 -*-
from __future__ import annotations

import random
import re
import time
from fastapi import APIRouter, HTTPException

from app.db import fetch_all, fetch_one, execute, ACCOUNT_TABLE, now_str
from app.schemas import VerificationCodeRequest, RegisterRequest, LoginRequest, AuthResponse, AccountOut
from app.security import create_token, hash_password, verify_password
from app.config import settings

router = APIRouter()

_VERIFICATION_CODES: dict[str, dict] = {}


def _account_row_to_dict(row) -> dict:
    return {
        "id": row["id"],
        "username": row["username"],
        "role": row["role"],
        "status": row["status"],
        "phone": row["phone"] or "",
        "email": row["email"] or "",
        "displayName": row["display_name"] or "",
        "createdTime": row["created_time"],
        "updatedTime": row["updated_time"],
    }


@router.get("/health")
def auth_health():
    return {"status": "ok", "backend": "FastAPI", "service": "auth", "time": now_str()}


@router.post("/verification-code")
def send_verification_code(payload: VerificationCodeRequest):
    target = payload.target.strip()
    if not target:
        raise HTTPException(status_code=400, detail="手机号或邮箱不能为空")
    if payload.channel == "phone" and not re.fullmatch(r"1\d{10}", target):
        raise HTTPException(status_code=400, detail="手机号格式不正确")
    if payload.channel == "email" and "@" not in target:
        raise HTTPException(status_code=400, detail="邮箱格式不正确")
    code = f"{random.randint(100000, 999999):06d}"
    key = f"{payload.channel}:{target}"
    _VERIFICATION_CODES[key] = {"code": code, "expires_at": time.time() + settings.verification_expire_seconds}
    return {
        "success": True,
        "message": "验证码已生成",
        "demoCode": code,
        "expiresIn": settings.verification_expire_seconds,
    }


def _validate_code(channel: str, target: str, code: str) -> None:
    key = f"{channel}:{target}"
    record = _VERIFICATION_CODES.get(key)
    if not record:
        raise HTTPException(status_code=400, detail="请先获取验证码")
    if time.time() > record["expires_at"]:
        _VERIFICATION_CODES.pop(key, None)
        raise HTTPException(status_code=400, detail="验证码已过期")
    if record["code"] != code:
        raise HTTPException(status_code=400, detail="验证码错误")
    _VERIFICATION_CODES.pop(key, None)


@router.post("/register")
def register(payload: RegisterRequest):
    phone = payload.phone.strip()
    email = payload.email.strip()
    if not phone and not email:
        raise HTTPException(status_code=400, detail="手机号或邮箱至少填写一个")
    channel = "phone" if phone else "email"
    target = phone or email
    _validate_code(channel, target, payload.verificationCode.strip())

    exists = fetch_one(
        f"SELECT id FROM {ACCOUNT_TABLE} WHERE username = ? OR (? != '' AND phone = ?) OR (? != '' AND email = ?)",
        (payload.username, phone, phone, email, email),
    )
    if exists:
        raise HTTPException(status_code=400, detail="用户名、手机号或邮箱已存在")

    now = now_str()
    account_id = execute(
        f"""INSERT INTO {ACCOUNT_TABLE}
        (username, password_hash, phone, email, role, status, phone_verified, email_verified, display_name, created_time, updated_time)
        VALUES (?, ?, ?, ?, 'user', 'active', ?, ?, ?, ?, ?)""",
        (
            payload.username,
            hash_password(payload.password),
            phone or None,
            email or None,
            1 if phone else 0,
            1 if email else 0,
            payload.username,
            now,
            now,
        ),
    )
    row = fetch_one(f"SELECT * FROM {ACCOUNT_TABLE} WHERE id = ?", (account_id,))
    token = create_token(row["id"], row["username"], row["role"])
    return {"token": token, "account": _account_row_to_dict(row)}


@router.post("/login")
def login(payload: LoginRequest):
    identifier = payload.identifier.strip()
    row = fetch_one(
        f"SELECT * FROM {ACCOUNT_TABLE} WHERE username = ? OR phone = ? OR email = ?",
        (identifier, identifier, identifier),
    )
    if not row or not verify_password(payload.password, row["password_hash"]):
        raise HTTPException(status_code=401, detail="账号或密码错误")
    if row["status"] == "banned":
        raise HTTPException(status_code=403, detail="账号已被封禁，无法登录")
    token = create_token(row["id"], row["username"], row["role"])
    return {"token": token, "account": _account_row_to_dict(row)}
