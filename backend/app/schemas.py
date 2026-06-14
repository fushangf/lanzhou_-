# -*- coding: utf-8 -*-
from __future__ import annotations

from typing import Optional, Literal, List
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict, field_validator

RoleType = Literal["supervisor", "admin", "user"]
StatusType = Literal["active", "banned"]
FeatureType = Literal["POINT", "LINE", "POLYGON"]


class SpatialFeatureIn(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    id: Optional[int] = None
    name: str
    description: str = ""
    color: str = "#CD853F"
    featureType: Optional[FeatureType] = None
    tableName: Optional[str] = None
    wktGeometry: Optional[str] = Field(default=None, alias="wktGeometry")
    geometry: Optional[str] = None

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str):
        if not v or not v.strip():
            raise ValueError("名称不能为空")
        return v.strip()

    def resolved_wkt(self) -> str:
        value = (self.wktGeometry or self.geometry or "").strip()
        if not value:
            raise ValueError("WKT 几何不能为空")
        return value

    def resolved_type(self) -> FeatureType:
        if self.featureType:
            return self.featureType
        if self.tableName:
            mapping = {
                "point_features": "POINT",
                "line_features": "LINE",
                "polygon_features": "POLYGON",
            }
            if self.tableName in mapping:
                return mapping[self.tableName]  # type: ignore[return-value]
        wkt = self.resolved_wkt().upper()
        if wkt.startswith("POINT"):
            return "POINT"
        if wkt.startswith("LINESTRING"):
            return "LINE"
        if wkt.startswith("POLYGON"):
            return "POLYGON"
        raise ValueError("无法识别要素类型")


class SpatialFeatureOut(BaseModel):
    id: int
    name: str
    description: str = ""
    featureType: FeatureType
    tableName: str
    wktGeometry: str
    color: str = "#CD853F"
    createdTime: str
    updatedTime: str


class LoginRequest(BaseModel):
    identifier: str
    password: str


class VerificationCodeRequest(BaseModel):
    channel: Literal["phone", "email"] = "phone"
    target: str


class RegisterRequest(BaseModel):
    username: str
    password: str
    phone: str = ""
    email: str = ""
    verificationCode: str

    @field_validator("username", "password")
    @classmethod
    def strip_required(cls, v: str):
        if not v or not v.strip():
            raise ValueError("字段不能为空")
        return v.strip()

    @field_validator("phone", "email", "verificationCode")
    @classmethod
    def strip_optional(cls, v: str):
        return (v or "").strip()


class AccountOut(BaseModel):
    id: int
    username: str
    role: RoleType
    status: StatusType
    phone: str = ""
    email: str = ""
    displayName: str = ""
    createdTime: str
    updatedTime: str


class AuthResponse(BaseModel):
    token: str
    account: AccountOut


class RoleUpdateRequest(BaseModel):
    role: RoleType


class StatusUpdateRequest(BaseModel):
    status: StatusType


class HealthResponse(BaseModel):
    status: str
    backend: str
    database: str
    time: str
