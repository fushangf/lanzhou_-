@echo off
chcp 65001 >nul 2>&1
setlocal enabledelayedexpansion

cd /d "%~dp0"

echo ==============================================
echo  Lanzhou Spatial Data Manager - FastAPI Backend
echo ==============================================
echo/

where python >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Python not found
    echo Please install Python 3.10+ and add to PATH
    pause
    exit /b 1
)

if not exist ".venv\Scripts\python.exe" (
    echo [1/4] Creating virtual environment...
    python -m venv .venv
    if errorlevel 1 (
        echo [ERROR] Failed to create virtual environment
        pause
        exit /b 1
    )
)

echo [2/4] Activating virtual environment...
call ".venv\Scripts\activate.bat"

echo [3/4] Installing/updating dependencies...
python -m pip install --upgrade pip >nul 2>&1
pip install -r requirements.txt
if errorlevel 1 (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)

echo [4/4] Starting backend server...
echo Health: http://127.0.0.1:8081/api/spatial/health
echo Docs:   http://127.0.0.1:8081/api/docs
echo/
python -m uvicorn main:app --host 127.0.0.1 --port 8081 --reload

echo/
echo Backend server stopped.
pause
