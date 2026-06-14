# -*- coding: utf-8 -*-
from __future__ import annotations

import re
import sqlite3
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path
from typing import Iterable, Optional

from app.config import settings
from app.security import hash_password

POINT_TABLE = "point_features"
LINE_TABLE = "line_features"
POLYGON_TABLE = "polygon_features"
ACCOUNT_TABLE = "user_accounts"

TABLE_BY_TYPE = {
    "POINT": POINT_TABLE,
    "LINE": LINE_TABLE,
    "POLYGON": POLYGON_TABLE,
}
TYPE_BY_TABLE = {v: k for k, v in TABLE_BY_TYPE.items()}


def now_str() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


@contextmanager
def get_conn():
    conn = sqlite3.connect(settings.sqlite_path)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def initialize_database() -> None:
    settings.data_dir.mkdir(parents=True, exist_ok=True)
    with get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS point_features (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT DEFAULT '',
                wkt_geometry TEXT NOT NULL,
                color TEXT DEFAULT '#CD853F',
                created_time TEXT NOT NULL,
                updated_time TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS line_features (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT DEFAULT '',
                wkt_geometry TEXT NOT NULL,
                color TEXT DEFAULT '#CD853F',
                created_time TEXT NOT NULL,
                updated_time TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS polygon_features (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT DEFAULT '',
                wkt_geometry TEXT NOT NULL,
                color TEXT DEFAULT '#CD853F',
                created_time TEXT NOT NULL,
                updated_time TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS user_accounts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                phone TEXT UNIQUE,
                email TEXT UNIQUE,
                role TEXT NOT NULL DEFAULT 'user',
                status TEXT NOT NULL DEFAULT 'active',
                phone_verified INTEGER NOT NULL DEFAULT 0,
                email_verified INTEGER NOT NULL DEFAULT 0,
                display_name TEXT DEFAULT '',
                created_time TEXT NOT NULL,
                updated_time TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_point_name ON point_features(name);
            CREATE INDEX IF NOT EXISTS idx_line_name ON line_features(name);
            CREATE INDEX IF NOT EXISTS idx_polygon_name ON polygon_features(name);
            """
        )
        seed_data(conn)


def seed_data(conn: sqlite3.Connection) -> None:
    def _count(table: str) -> int:
        return int(conn.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0])

    if _count(POINT_TABLE) == 0:
        t = now_str()
        conn.executemany(
            f"INSERT INTO {POINT_TABLE}(name, description, wkt_geometry, color, created_time, updated_time) VALUES (?, ?, ?, ?, ?, ?)",
            [
                ("中山桥", "黄河第一桥，兰州标志性景观", "POINT(103.816 36.064)", "#E53935", t, t),
                ("东方红广场", "兰州市中心重要广场", "POINT(103.842 36.055)", "#CD853F", t, t),
                ("白塔山", "兰州著名景点", "POINT(103.815 36.070)", "#FF851B", t, t),
            ],
        )
    if _count(LINE_TABLE) == 0:
        t = now_str()
        conn.executemany(
            f"INSERT INTO {LINE_TABLE}(name, description, wkt_geometry, color, created_time, updated_time) VALUES (?, ?, ?, ?, ?, ?)",
            [
                ("黄河风情线", "沿黄河城市景观带", "LINESTRING(103.750 36.070,103.800 36.060,103.850 36.055)", "#1E88E5", t, t),
            ],
        )
    if _count(POLYGON_TABLE) == 0:
        t = now_str()
        conn.executemany(
            f"INSERT INTO {POLYGON_TABLE}(name, description, wkt_geometry, color, created_time, updated_time) VALUES (?, ?, ?, ?, ?, ?)",
            [
                ("白塔山景区范围", "示意面数据", "POLYGON((103.808 36.068,103.821 36.068,103.821 36.076,103.808 36.076,103.808 36.068))", "#8BC34A", t, t),
            ],
        )
    if _count(ACCOUNT_TABLE) == 0:
        t = now_str()
        accounts = [
            ("supervisor", hash_password("123456"), None, "supervisor@local.demo", "supervisor", "active", 0, 1, "系统主管", t, t),
            ("admin", hash_password("123456"), None, "admin@local.demo", "admin", "active", 0, 1, "系统管理员", t, t),
            ("user01", hash_password("123456"), "13800138001", None, "user", "active", 1, 0, "普通用户01", t, t),
            ("user02", hash_password("123456"), "13800138002", None, "user", "active", 1, 0, "普通用户02", t, t),
        ]
        conn.executemany(
            f"""INSERT INTO {ACCOUNT_TABLE}
            (username, password_hash, phone, email, role, status, phone_verified, email_verified, display_name, created_time, updated_time)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            accounts,
        )


def fetch_all(query: str, params: tuple = ()) -> list[sqlite3.Row]:
    with get_conn() as conn:
        return list(conn.execute(query, params).fetchall())


def fetch_one(query: str, params: tuple = ()) -> Optional[sqlite3.Row]:
    with get_conn() as conn:
        return conn.execute(query, params).fetchone()


def execute(query: str, params: tuple = ()) -> int:
    with get_conn() as conn:
        cur = conn.execute(query, params)
        return int(cur.lastrowid or 0)


def execute_noresult(query: str, params: tuple = ()) -> int:
    with get_conn() as conn:
        cur = conn.execute(query, params)
        return cur.rowcount


def table_for_type(feature_type: str) -> str:
    upper = (feature_type or "").upper()
    if upper not in TABLE_BY_TYPE:
        raise ValueError(f"不支持的要素类型：{feature_type}")
    return TABLE_BY_TYPE[upper]


def type_for_table(table_name: str) -> str:
    if table_name not in TYPE_BY_TABLE:
        raise ValueError(f"不支持的数据表：{table_name}")
    return TYPE_BY_TABLE[table_name]
