# -*- coding: utf-8 -*-
from __future__ import annotations

import math
import re
from typing import Iterable

POINT_RE = re.compile(r"^POINT\s*\(\s*([-\d.]+)\s+([-\d.]+)\s*\)$", re.I)
LINE_RE = re.compile(r"^LINESTRING\s*\(\s*(.+)\s*\)$", re.I)
POLYGON_RE = re.compile(r"^POLYGON\s*\(\s*\(\s*(.+)\s*\)\s*\)$", re.I)


def is_valid_wkt(wkt: str) -> bool:
    wkt = (wkt or "").strip()
    if not wkt:
        return False
    if POINT_RE.match(wkt):
        return True
    if LINE_RE.match(wkt):
        try:
            pts = _parse_coord_list(LINE_RE.match(wkt).group(1))
            return len(pts) >= 2
        except Exception:
            return False
    if POLYGON_RE.match(wkt):
        try:
            pts = _parse_coord_list(POLYGON_RE.match(wkt).group(1))
            return len(pts) >= 4
        except Exception:
            return False
    return False


def parse_wkt(wkt: str) -> tuple[str, list[tuple[float, float]]]:
    wkt = (wkt or "").strip()
    m = POINT_RE.match(wkt)
    if m:
        return "POINT", [(float(m.group(1)), float(m.group(2)))]
    m = LINE_RE.match(wkt)
    if m:
        return "LINE", _parse_coord_list(m.group(1))
    m = POLYGON_RE.match(wkt)
    if m:
        return "POLYGON", _parse_coord_list(m.group(1))
    raise ValueError("WKT 格式无效")


def _parse_coord_list(raw: str) -> list[tuple[float, float]]:
    points: list[tuple[float, float]] = []
    for part in raw.split(","):
        nums = part.strip().split()
        if len(nums) != 2:
            raise ValueError("坐标格式无效")
        points.append((float(nums[0]), float(nums[1])))
    return points


def bbox_of_points(points: Iterable[tuple[float, float]]) -> tuple[float, float, float, float]:
    pts = list(points)
    lngs = [p[0] for p in pts]
    lats = [p[1] for p in pts]
    return (min(lngs), min(lats), max(lngs), max(lats))


def intersects_bounds(wkt: str, min_lng: float, min_lat: float, max_lng: float, max_lat: float) -> bool:
    _, pts = parse_wkt(wkt)
    g_min_lng, g_min_lat, g_max_lng, g_max_lat = bbox_of_points(pts)
    return not (g_max_lng < min_lng or g_min_lng > max_lng or g_max_lat < min_lat or g_min_lat > max_lat)


def haversine(lon1: float, lat1: float, lon2: float, lat2: float) -> float:
    R = 6371000
    p1 = math.radians(lat1)
    p2 = math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlambda / 2) ** 2
    return 2 * R * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def min_distance_to_geometry(wkt: str, lon: float, lat: float) -> float:
    _, pts = parse_wkt(wkt)
    return min(haversine(lon, lat, p[0], p[1]) for p in pts)
