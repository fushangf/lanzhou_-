# -*- coding: utf-8 -*-
from __future__ import annotations

from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query

from app.db import (
    fetch_all,
    fetch_one,
    execute,
    execute_noresult,
    TABLE_BY_TYPE,
    table_for_type,
    type_for_table,
    now_str,
)
from app.schemas import SpatialFeatureIn
from app.geometry import is_valid_wkt, parse_wkt, intersects_bounds, min_distance_to_geometry
from app.deps import require_admin

router = APIRouter()


def _row_to_feature(row, feature_type: str) -> dict:
    return {
        "id": row["id"],
        "name": row["name"],
        "description": row["description"] or "",
        "featureType": feature_type,
        "tableName": table_for_type(feature_type),
        "wktGeometry": row["wkt_geometry"],
        "color": row["color"] or "#CD853F",
        "createdTime": row["created_time"],
        "updatedTime": row["updated_time"],
    }


def _validate_feature(payload: SpatialFeatureIn, forced_type: str | None = None) -> tuple[str, str]:
    feature_type = forced_type or payload.resolved_type()
    wkt = payload.resolved_wkt()
    if not is_valid_wkt(wkt):
        raise HTTPException(status_code=400, detail="WKT 格式无效")
    geom_kind, _ = parse_wkt(wkt)
    if feature_type == "POINT" and geom_kind != "POINT":
        raise HTTPException(status_code=400, detail="点表只能保存 POINT 几何")
    if feature_type == "LINE" and geom_kind != "LINE":
        raise HTTPException(status_code=400, detail="线表只能保存 LINESTRING 几何")
    if feature_type == "POLYGON" and geom_kind != "POLYGON":
        raise HTTPException(status_code=400, detail="面表只能保存 POLYGON 几何")
    return feature_type, wkt


def _query_type(feature_type: str) -> list[dict]:
    table = table_for_type(feature_type)
    rows = fetch_all(f"SELECT * FROM {table} ORDER BY id DESC")
    return [_row_to_feature(row, feature_type) for row in rows]


def _query_one(feature_type: str, item_id: int) -> dict | None:
    table = table_for_type(feature_type)
    row = fetch_one(f"SELECT * FROM {table} WHERE id = ?", (item_id,))
    return _row_to_feature(row, feature_type) if row else None


def _create_one(payload: SpatialFeatureIn, forced_type: str | None = None) -> dict:
    feature_type, wkt = _validate_feature(payload, forced_type)
    table = table_for_type(feature_type)
    now = now_str()
    item_id = execute(
        f"INSERT INTO {table}(name, description, wkt_geometry, color, created_time, updated_time) VALUES (?, ?, ?, ?, ?, ?)",
        (payload.name.strip(), payload.description.strip(), wkt, (payload.color or "#CD853F").strip(), now, now),
    )
    return _query_one(feature_type, item_id)


def _update_one(item_id: int, payload: SpatialFeatureIn, forced_type: str | None = None) -> dict:
    feature_type, wkt = _validate_feature(payload, forced_type)
    table = table_for_type(feature_type)
    row_count = execute_noresult(
        f"UPDATE {table} SET name = ?, description = ?, wkt_geometry = ?, color = ?, updated_time = ? WHERE id = ?",
        (payload.name.strip(), payload.description.strip(), wkt, (payload.color or "#CD853F").strip(), now_str(), item_id),
    )
    if row_count <= 0:
        raise HTTPException(status_code=404, detail="要素不存在")
    return _query_one(feature_type, item_id)


def _delete_one(feature_type: str, item_id: int):
    table = table_for_type(feature_type)
    row_count = execute_noresult(f"DELETE FROM {table} WHERE id = ?", (item_id,))
    if row_count <= 0:
        raise HTTPException(status_code=404, detail="要素不存在")
    return None


def _search_rows(keyword: str, feature_type: str | None = None) -> list[dict]:
    keyword = (keyword or "").strip()
    sql_like = f"%{keyword}%"
    types = [feature_type] if feature_type else ["POINT", "LINE", "POLYGON"]
    results: list[dict] = []
    for tp in types:
        table = table_for_type(tp)
        rows = fetch_all(
            f"SELECT * FROM {table} WHERE ? = '' OR name LIKE ? OR description LIKE ? ORDER BY id DESC",
            (keyword, sql_like, sql_like),
        )
        results.extend(_row_to_feature(row, tp) for row in rows)
    return results


def _bounds_rows(min_lng: float, min_lat: float, max_lng: float, max_lat: float, feature_type: str | None = None) -> list[dict]:
    types = [feature_type] if feature_type else ["POINT", "LINE", "POLYGON"]
    results: list[dict] = []
    for tp in types:
        for item in _query_type(tp):
            if intersects_bounds(item["wktGeometry"], min_lng, min_lat, max_lng, max_lat):
                results.append(item)
    return results


def _distance_rows(lng: float, lat: float, distance: float) -> list[dict]:
    results: list[dict] = []
    for tp in ["POINT", "LINE", "POLYGON"]:
        for item in _query_type(tp):
            if min_distance_to_geometry(item["wktGeometry"], lng, lat) <= distance:
                results.append(item)
    return results


@router.get("/health")
def health():
    return {
        "status": "healthy",
        "backend": "FastAPI",
        "database": "sqlite",
        "time": now_str(),
        "message": "兰州市空间数据管理系统 API 运行正常",
    }


@router.get("/features")
def get_all_features():
    return _query_type("POINT") + _query_type("LINE") + _query_type("POLYGON")


@router.get("/features/search")
def search_all(keyword: str = Query(default="")):
    return _search_rows(keyword)


@router.get("/bounds")
def bounds(minLng: float, minLat: float, maxLng: float, maxLat: float):
    return _bounds_rows(minLng, minLat, maxLng, maxLat)


@router.get("/distance")
def distance(lng: float, lat: float, distance: float = 1000):
    return _distance_rows(lng, lat, distance)


@router.get("/points")
def get_points():
    return _query_type("POINT")


@router.get("/points/{item_id}")
def get_point(item_id: int):
    item = _query_one("POINT", item_id)
    if not item:
        raise HTTPException(status_code=404, detail="要素不存在")
    return item


@router.post("/points")
def create_point(payload: SpatialFeatureIn, current=Depends(require_admin)):
    return _create_one(payload, "POINT")


@router.post("/points/batch")
def create_points_batch(payloads: list[SpatialFeatureIn], current=Depends(require_admin)):
    return [_create_one(payload, "POINT") for payload in payloads]


@router.put("/points/{item_id}")
def update_point(item_id: int, payload: SpatialFeatureIn, current=Depends(require_admin)):
    return _update_one(item_id, payload, "POINT")


@router.delete("/points/{item_id}", status_code=204)
def delete_point(item_id: int, current=Depends(require_admin)):
    _delete_one("POINT", item_id)
    return None


@router.get("/points/search")
def search_points(keyword: str = Query(default="")):
    return _search_rows(keyword, "POINT")


@router.get("/points/stats")
def point_stats():
    return {"count": len(_query_type("POINT"))}


@router.get("/points/bounds")
def point_bounds(minLng: float, minLat: float, maxLng: float, maxLat: float):
    return _bounds_rows(minLng, minLat, maxLng, maxLat, "POINT")


@router.get("/lines")
def get_lines():
    return _query_type("LINE")


@router.get("/lines/{item_id}")
def get_line(item_id: int):
    item = _query_one("LINE", item_id)
    if not item:
        raise HTTPException(status_code=404, detail="要素不存在")
    return item


@router.post("/lines")
def create_line(payload: SpatialFeatureIn, current=Depends(require_admin)):
    return _create_one(payload, "LINE")


@router.post("/lines/batch")
def create_lines_batch(payloads: list[SpatialFeatureIn], current=Depends(require_admin)):
    return [_create_one(payload, "LINE") for payload in payloads]


@router.put("/lines/{item_id}")
def update_line(item_id: int, payload: SpatialFeatureIn, current=Depends(require_admin)):
    return _update_one(item_id, payload, "LINE")


@router.delete("/lines/{item_id}", status_code=204)
def delete_line(item_id: int, current=Depends(require_admin)):
    _delete_one("LINE", item_id)
    return None


@router.get("/lines/search")
def search_lines(keyword: str = Query(default="")):
    return _search_rows(keyword, "LINE")


@router.get("/lines/stats")
def line_stats():
    return {"count": len(_query_type("LINE"))}


@router.get("/lines/bounds")
def line_bounds(minLng: float, minLat: float, maxLng: float, maxLat: float):
    return _bounds_rows(minLng, minLat, maxLng, maxLat, "LINE")


@router.get("/polygons")
def get_polygons():
    return _query_type("POLYGON")


@router.get("/polygons/{item_id}")
def get_polygon(item_id: int):
    item = _query_one("POLYGON", item_id)
    if not item:
        raise HTTPException(status_code=404, detail="要素不存在")
    return item


@router.post("/polygons")
def create_polygon(payload: SpatialFeatureIn, current=Depends(require_admin)):
    return _create_one(payload, "POLYGON")


@router.post("/polygons/batch")
def create_polygons_batch(payloads: list[SpatialFeatureIn], current=Depends(require_admin)):
    return [_create_one(payload, "POLYGON") for payload in payloads]


@router.put("/polygons/{item_id}")
def update_polygon(item_id: int, payload: SpatialFeatureIn, current=Depends(require_admin)):
    return _update_one(item_id, payload, "POLYGON")


@router.delete("/polygons/{item_id}", status_code=204)
def delete_polygon(item_id: int, current=Depends(require_admin)):
    _delete_one("POLYGON", item_id)
    return None


@router.get("/polygons/search")
def search_polygons(keyword: str = Query(default="")):
    return _search_rows(keyword, "POLYGON")


@router.get("/polygons/stats")
def polygon_stats():
    return {"count": len(_query_type("POLYGON"))}


@router.get("/polygons/bounds")
def polygon_bounds(minLng: float, minLat: float, maxLng: float, maxLat: float):
    return _bounds_rows(minLng, minLat, maxLng, maxLat, "POLYGON")
