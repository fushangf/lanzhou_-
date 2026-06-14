# 兰州市空间数据管理系统

基于 **FastAPI + SQLite** 的空间数据管理平台，提供点、线、面三类地理要素的增删改查，以及用户认证与账号管理功能。

## 技术栈

| 层级 | 技术 |
|------|------|
| 后端 | Python 3.x · FastAPI · SQLite |
| 前端 | 原生 HTML/CSS/JS |
| 接口文档 | Swagger UI（内置） |

## 项目结构

```
lanzhou_python/
├── auth.html               # 登录 / 注册页
├── index.html              # 主地图页面
├── offline.html            # 离线提示页
├── start-server.py         # 前端静态文件服务器
├── start-system-python.bat # Windows 一键启动脚本
├── js/
│   ├── api.js              # 接口请求封装
│   └── app.js              # 地图与交互逻辑
├── backend/
│   ├── main.py             # FastAPI 应用入口
│   ├── requirements.txt    # Python 依赖
│   ├── .env.example        # 环境变量模板
│   ├── start_backend.bat   # 后端独立启动脚本（Windows）
│   ├── data/
│   │   └── lanzhou_spatial.db  # SQLite 数据库（运行后自动生成）
│   └── app/
│       ├── config.py       # 配置项
│       ├── db.py           # 数据库初始化 & 操作
│       ├── deps.py         # 依赖注入
│       ├── geometry.py     # 几何工具函数
│       ├── schemas.py      # Pydantic 数据模型
│       ├── security.py     # 认证与权限
│       └── routers/
│           ├── auth.py     # 认证接口
│           ├── accounts.py # 账号管理接口
│           └── spatial.py  # 空间数据接口
└── docs/
    ├── api-contract.md
    └── 项目结构文档-清理版.md
```

## 快速启动

### 环境要求

- Python 3.10+
- Windows（推荐）或任意支持 Python 的平台

### 方式一：一键启动（推荐，Windows）

```bat
start-system-python.bat
```

启动后访问：

| 地址 | 说明 |
|------|------|
| `http://127.0.0.1:8888/auth.html` | 登录页 |
| `http://127.0.0.1:8888` | 主页面 |
| `http://127.0.0.1:8081/api/docs` | Swagger 接口文档 |
| `http://127.0.0.1:8081/api/spatial/health` | 后端健康检查 |

### 方式二：手动分步启动

**启动后端**

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8081 --reload
```

**启动前端**

```bash
# 新开终端，回到项目根目录
python start-server.py
```

## 默认账号

首次启动时数据库会自动初始化以下测试账号，密码均为 `123456`：

| 用户名 | 角色 |
|--------|------|
| `supervisor` | 主管 |
| `admin` | 管理员 |
| `user01` | 普通用户 |
| `user02` | 普通用户 |

## API 概览

### 认证

```
GET  /api/auth/health
POST /api/auth/verification-code
POST /api/auth/register
POST /api/auth/login
```

### 账号管理

```
GET /api/accounts
GET /api/accounts/{id}
PUT /api/accounts/{id}/role
PUT /api/accounts/{id}/status
```

### 空间数据（点 / 线 / 面）

每种要素类型（`points` / `lines` / `polygons`）均支持：

```
GET    /api/spatial/{type}
GET    /api/spatial/{type}/{id}
POST   /api/spatial/{type}
POST   /api/spatial/{type}/batch
PUT    /api/spatial/{type}/{id}
DELETE /api/spatial/{type}/{id}
GET    /api/spatial/{type}/search
GET    /api/spatial/{type}/stats
GET    /api/spatial/{type}/bounds
```

以及全要素查询：

```
GET /api/spatial/features
GET /api/spatial/features/search
GET /api/spatial/bounds
GET /api/spatial/distance
```

## 权限说明

| 角色 | 权限 |
|------|------|
| 未登录 | 查看、查询 |
| 普通用户 | 查看、查询、下载 |
| 管理员 | 新增、编辑、删除、导入；可封禁普通用户 |
| 主管 | 全部权限；可设置 / 撤销管理员、封禁任意账号 |

## 环境变量

复制 `backend/.env.example` 为 `backend/.env` 后按需修改：

```env
# 参考 backend/.env.example
```

## License

MIT
