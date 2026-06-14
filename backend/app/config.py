# -*- coding: utf-8 -*-
from dataclasses import dataclass, field
from pathlib import Path
import os


@dataclass
class Settings:
    project_name: str = "兰州市空间数据管理系统"
    host: str = os.getenv("HOST", "127.0.0.1")
    port: int = int(os.getenv("PORT", "8081"))
    reload: bool = os.getenv("RELOAD", "true").lower() == "true"
    secret_key: str = os.getenv("SECRET_KEY", "lanzhou-spatial-fastapi-secret-change-me")
    token_expire_minutes: int = int(os.getenv("TOKEN_EXPIRE_MINUTES", "1440"))
    allowed_origins: list[str] = field(default_factory=lambda: [item.strip() for item in os.getenv("ALLOWED_ORIGINS", "*").split(",") if item.strip()] or ["*"])
    verification_expire_seconds: int = int(os.getenv("VERIFICATION_EXPIRE_SECONDS", "300"))
    backend_dir: Path = Path(__file__).resolve().parents[1]
    data_dir: Path = Path(__file__).resolve().parents[1] / "data"
    sqlite_path: Path = Path(__file__).resolve().parents[1] / "data" / "lanzhou_spatial.db"


settings = Settings()
settings.data_dir.mkdir(parents=True, exist_ok=True)
