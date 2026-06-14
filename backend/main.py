#!/usr/bin/env python3
# -*- coding: utf-8 -*-
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db import initialize_database
from app.routers import auth, accounts, spatial

app = FastAPI(
    title="兰州市空间数据管理系统后端",
    description="FastAPI 后端，适配前端四表接口：点、线、面、账号人员。",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["认证"])
app.include_router(accounts.router, prefix="/api/accounts", tags=["账号管理"])
app.include_router(spatial.router, prefix="/api/spatial", tags=["空间数据"])


@app.on_event("startup")
def _startup():
    initialize_database()


@app.get("/")
def root():
    return {
        "message": "兰州市空间数据管理系统 FastAPI 后端已启动",
        "docs": "/api/docs",
        "health": "/api/spatial/health",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=settings.host, port=settings.port, reload=settings.reload)
