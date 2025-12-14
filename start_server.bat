@echo off
echo =======================================
echo    ProVeloce Backend Startup Script
echo =======================================
echo.

REM Start MongoDB
echo [1/2] Starting MongoDB...
set MONGO_DIR=C:\mongodb\mongodb-win32-x86_64-windows-7.0.14\bin
set DATA_DIR=C:\mongodb\data\db

if not exist "%DATA_DIR%" (
    echo Creating data directory...
    mkdir "%DATA_DIR%"
)

start "MongoDB" /MIN "%MONGO_DIR%\mongod.exe" --dbpath "%DATA_DIR%" --port 27017

echo MongoDB started on port 27017
timeout /t 3 /nobreak > nul

REM Start FastAPI Backend
echo [2/2] Starting FastAPI Backend...
cd /d "%~dp0backend"
py -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload

pause
