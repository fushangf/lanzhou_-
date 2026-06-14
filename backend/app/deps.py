# -*- coding: utf-8 -*-
from __future__ import annotations

from fastapi import Depends, HTTPException, Header

from app.security import require_user, require_roles


get_current_user = require_user
require_admin = require_roles("admin", "supervisor")
require_supervisor = require_roles("supervisor")


def require_account_manager(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") not in {"admin", "supervisor"}:
        raise HTTPException(status_code=403, detail="当前账号无权管理账号")
    return user
