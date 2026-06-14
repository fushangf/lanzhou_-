# 四表入库接口约定

前端已经按以下接口做了适配。后端未启动时会自动回退到 localStorage 演示模式。

## 空间数据表

| 类型 | 数据表 | 几何类型 | 前端 endpoint |
|---|---|---|---|
| POINT | point_features | Point | `/api/spatial/points` |
| LINE | line_features | LineString | `/api/spatial/lines` |
| POLYGON | polygon_features | Polygon | `/api/spatial/polygons` |

### 空间要素 JSON 字段

```json
{
  "id": 1,
  "name": "中山桥",
  "description": "黄河第一桥，兰州地标",
  "featureType": "POINT",
  "tableName": "point_features",
  "wktGeometry": "POINT(103.816 36.064)",
  "color": "#FF4136",
  "createdTime": "2026-06-05 10:00:00",
  "updatedTime": "2026-06-05 10:00:00"
}
```

后端可以接收 `wktGeometry`，入库时按类型写入对应表：

```sql
geometry::STGeomFromText(@wktGeometry, 4326)
```

## 账号人员信息表

账号人员信息统一放入 `user_accounts`。

| 字段 | 说明 |
|---|---|
| username | 登录账号，唯一 |
| password_hash | 密码哈希，不建议存明文 |
| phone | 手机号，支持注册和登录 |
| email | 邮箱，支持注册和登录 |
| role | supervisor / admin / user |
| status | active / banned |
| phone_verified | 手机号是否验证 |
| email_verified | 邮箱是否验证 |

## 认证与账号接口

| 功能 | 方法 | endpoint |
|---|---|---|
| 认证健康检查 | GET | `/api/auth/health` |
| 发送验证码 | POST | `/api/auth/verification-code` |
| 注册 | POST | `/api/auth/register` |
| 登录 | POST | `/api/auth/login` |
| 账号列表 | GET | `/api/accounts` |
| 修改角色 | PUT | `/api/accounts/{id}/role` |
| 修改状态 | PUT | `/api/accounts/{id}/status` |

登录接口建议返回：

```json
{
  "token": "jwt-or-session-token",
  "account": {
    "id": 1,
    "username": "user01",
    "role": "user",
    "status": "active",
    "phone": "13800138001",
    "email": ""
  }
}
```
