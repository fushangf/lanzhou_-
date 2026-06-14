# -*- coding: utf-8 -*-
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from app.db import fetch_all, fetch_one, execute_noresult, ACCOUNT_TABLE, now_str
from app.schemas import RoleUpdateRequest, StatusUpdateRequest
from app.deps import require_account_manager

router = APIRouter()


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


@router.get("")
def list_accounts(current=Depends(require_account_manager)):
    rows = fetch_all(f"SELECT * FROM {ACCOUNT_TABLE} ORDER BY CASE role WHEN 'supervisor' THEN 1 WHEN 'admin' THEN 2 ELSE 3 END, id ASC")
    return [_account_row_to_dict(row) for row in rows]


@router.get("/{account_id}")
def get_account(account_id: int, current=Depends(require_account_manager)):
    row = fetch_one(f"SELECT * FROM {ACCOUNT_TABLE} WHERE id = ?", (account_id,))
    if not row:
        raise HTTPException(status_code=404, detail="账号不存在")
    return _account_row_to_dict(row)


@router.put("/{account_id}/role")
def set_role(account_id: int, payload: RoleUpdateRequest, current=Depends(require_account_manager)):
    row = fetch_one(f"SELECT * FROM {ACCOUNT_TABLE} WHERE id = ?", (account_id,))
    if not row:
        raise HTTPException(status_code=404, detail="账号不存在")
    actor_role = current["role"]
    target_role = row["role"]
    new_role = payload.role

    if target_role == "supervisor":
        raise HTTPException(status_code=403, detail="主管账号不能被修改")
    if actor_role != "supervisor":
        raise HTTPException(status_code=403, detail="只有主管可以调整角色")
    execute_noresult(
        f"UPDATE {ACCOUNT_TABLE} SET role = ?, updated_time = ? WHERE id = ?",
        (new_role, now_str(), account_id),
    )
    updated = fetch_one(f"SELECT * FROM {ACCOUNT_TABLE} WHERE id = ?", (account_id,))
    return _account_row_to_dict(updated)


@router.put("/{account_id}/status")
def set_status(account_id: int, payload: StatusUpdateRequest, current=Depends(require_account_manager)):
    row = fetch_one(f"SELECT * FROM {ACCOUNT_TABLE} WHERE id = ?", (account_id,))
    if not row:
        raise HTTPException(status_code=404, detail="账号不存在")
    actor_role = current["role"]
    target_role = row["role"]
    new_status = payload.status

    if target_role == "supervisor":
        raise HTTPException(status_code=403, detail="主管账号不能被封禁")
    if actor_role == "admin" and target_role != "user":
        raise HTTPException(status_code=403, detail="管理员只能封禁普通用户")
    execute_noresult(
        f"UPDATE {ACCOUNT_TABLE} SET status = ?, updated_time = ? WHERE id = ?",
        (new_status, now_str(), account_id),
    )
    updated = fetch_one(f"SELECT * FROM {ACCOUNT_TABLE} WHERE id = ?", (account_id,))
    return _account_row_to_dict(updated)
