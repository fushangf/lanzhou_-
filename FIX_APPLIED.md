# 修复说明

本压缩包已整合页面 500 错误修复。

## 本次修复
- 修复 FastAPI / Starlette 新版本下 `TemplateResponse` 调用参数顺序问题
- 修复首页、登录页、注册页、工作台、管理页模板渲染 500 错误
- 保留 `run.py` 作为本地启动入口

## 启动
```bash
pip install -r requirements.txt
python run.py
```

打开：
- http://127.0.0.1:8000
- http://127.0.0.1:8000/login
- http://127.0.0.1:8000/register
