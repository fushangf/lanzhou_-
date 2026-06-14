@echo off
chcp 65001 >nul 2>&1
setlocal enabledelayedexpansion

set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"

echo ==============================================
echo  Lanzhou Spatial Data Manager - Python Startup
echo ==============================================
echo Project Dir: %ROOT%
echo/

if not exist "%ROOT%\backend\start_backend.bat" (
    echo [ERROR] Backend startup script not found
    echo Missing file: backend\start_backend.bat
    pause
    exit /b 1
)

if not exist "%ROOT%\start-server.py" (
    echo [ERROR] Frontend startup script not found
    echo Missing file: start-server.py
    pause
    exit /b 1
)

echo [1/3] Starting backend...
start "Backend 8081" /D "%ROOT%\backend" cmd /k "call start_backend.bat"

echo [2/3] Waiting for backend to warm up...
timeout /t 3 /nobreak >nul

echo [3/3] Starting frontend...
start "Frontend 8888" /D "%ROOT%" cmd /k "python start-server.py"

echo/
echo ==============================================
echo Startup Complete
echo   Frontend: http://127.0.0.1:8888
echo   Login:    http://127.0.0.1:8888/auth.html
echo   Health:   http://127.0.0.1:8081/api/spatial/health
echo ==============================================
pause
