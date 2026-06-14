# 兰州市空间数据管理系统 Python 后端

这是按你现有前端接口重写的 **FastAPI 后端**。  
目标是：**替代之前不稳定的 Java 启动链，直接对接你现有 `auth.html`、`index.html`、`offline.html`、`js/api.js`、`js/app.js`**。

## 这版后端已经适配的接口

### 认证
- `GET  /api/auth/health`
- `POST /api/auth/verification-code`
- `POST /api/auth/register`
- `POST /api/auth/login`

### 账号管理
- `GET  /api/accounts`
- `GET  /api/accounts/{id}`
- `PUT  /api/accounts/{id}/role`
- `PUT  /api/accounts/{id}/status`

### 空间数据
- `GET    /api/spatial/health`
- `GET    /api/spatial/features`
- `GET    /api/spatial/features/search`
- `GET    /api/spatial/bounds`
- `GET    /api/spatial/distance`

#### 点
- `GET    /api/spatial/points`
- `GET    /api/spatial/points/{id}`
- `POST   /api/spatial/points`
- `POST   /api/spatial/points/batch`
- `PUT    /api/spatial/points/{id}`
- `DELETE /api/spatial/points/{id}`
- `GET    /api/spatial/points/search`
- `GET    /api/spatial/points/stats`
- `GET    /api/spatial/points/bounds`

#### 线
- `GET    /api/spatial/lines`
- `GET    /api/spatial/lines/{id}`
- `POST   /api/spatial/lines`
- `POST   /api/spatial/lines/batch`
- `PUT    /api/spatial/lines/{id}`
- `DELETE /api/spatial/lines/{id}`
- `GET    /api/spatial/lines/search`
- `GET    /api/spatial/lines/stats`
- `GET    /api/spatial/lines/bounds`

#### 面
- `GET    /api/spatial/polygons`
- `GET    /api/spatial/polygons/{id}`
- `POST   /api/spatial/polygons`
- `POST   /api/spatial/polygons/batch`
- `PUT    /api/spatial/polygons/{id}`
- `DELETE /api/spatial/polygons/{id}`
- `GET    /api/spatial/polygons/search`
- `GET    /api/spatial/polygons/stats`
- `GET    /api/spatial/polygons/bounds`

## 数据存储说明

这版后端默认使用 **SQLite**，不依赖 SQL Server，启动更稳。

物理表：
- `point_features`
- `line_features`
- `polygon_features`
- `user_accounts`

数据库文件位置：
- `backend/data/lanzhou_spatial.db`

## 默认演示账号

密码均为：`123456`

- 主管：`supervisor`
- 管理员：`admin`
- 用户：`user01`
- 用户：`user02`

登录页不会展示主管账号提示，但数据库会自动初始化这些账号，方便你联调。

## 启动方式

### Windows
在 `backend/` 目录下双击：

`start_backend.bat`

### 手动命令
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8081 --reload
```

## 启动成功后访问
- 健康检查：`http://127.0.0.1:8081/api/spatial/health`
- Swagger：`http://127.0.0.1:8081/api/docs`

## 权限规则

- 未登录：只能查看、查询
- 用户：只能查询、查看、下载
- 管理员：可新增、编辑、删除、导入数据；可封禁普通用户
- 主管：可新增、编辑、删除、导入数据；可设管理员、撤销管理员、封禁账号

## 前端对接注意事项

你的前端 `js/api.js` 默认请求：
- `http://localhost:8081/api`

本后端已经按这个前缀实现，不需要改前端接口路径。

## 建议切换方式

如果你决定正式切到 Python 后端：
1. 保留前端文件
2. 保留 `backend/`
3. 停用旧的 Java `pom.xml`、`src/main/java`、`src/main/resources`
4. 使用根目录新的 Python 一键启动脚本
