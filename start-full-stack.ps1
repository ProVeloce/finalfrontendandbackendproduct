# ========================================
# ProVeloce Full Stack - Unified Start Script
# ========================================
# This script starts ALL services:
#   - Module1 (Auth Service) - Port 5001
#   - Module-2 (Matching Service) - Port 5002
#   - Module-2 AI Engine (FastAPI) - Port 8001
#   - Module-5 (Admin + Chat Service) - Port 5003
#   - Frontend (React + Vite) - Port 3001
# ========================================

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ProVeloce Full Stack Startup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check prerequisites
Write-Host "Checking prerequisites..." -ForegroundColor Yellow

# Check Node.js
try {
    $nodeVersion = node --version
    Write-Host "  ✓ Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Node.js not found! Please install Node.js" -ForegroundColor Red
    exit 1
}

# Check Python
try {
    $pythonVersion = py --version
    Write-Host "  ✓ Python: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Python not found! Please install Python 3.8+" -ForegroundColor Red
    exit 1
}

# Check MongoDB (optional warning)
$mongoRunning = Get-Service -Name MongoDB -ErrorAction SilentlyContinue
if ($mongoRunning) {
    Write-Host "  ✓ MongoDB service detected" -ForegroundColor Green
} else {
    Write-Host "  ⚠ MongoDB not detected (Module1 & Module-5 require MongoDB)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Starting all services..." -ForegroundColor Cyan
Write-Host ""

# Get the root directory
$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# ========================================
# 1. Start Module-2 AI Engine (FastAPI) - Port 8001
# ========================================
Write-Host "[1/5] Starting Module-2 AI Engine (FastAPI) on port 8001..." -ForegroundColor Yellow
$aiEnginePath = Join-Path $rootDir "Module-2\ai_engine"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$aiEnginePath'; `$env:PORT='8001'; Write-Host '🤖 AI Engine starting on port 8001...' -ForegroundColor Cyan; py app.py" -WindowStyle Normal
Start-Sleep -Seconds 3

# ========================================
# 2. Start Module-2 (Matching Service) - Port 5002
# ========================================
Write-Host "[2/5] Starting Module-2 (Matching Service) on port 5002..." -ForegroundColor Yellow
$module2Path = Join-Path $rootDir "Module-2"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$module2Path'; `$env:PORT='5002'; `$env:AI_ENGINE_URL='http://localhost:8001'; Write-Host '🔍 Matching Service starting on port 5002...' -ForegroundColor Cyan; npm start" -WindowStyle Normal
Start-Sleep -Seconds 2

# ========================================
# 3. Start Module1 (Auth Service) - Port 5001
# ========================================
Write-Host "[3/5] Starting Module1 (Auth Service) on port 5001..." -ForegroundColor Yellow
$module1Path = Join-Path $rootDir "Module1"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$module1Path'; `$env:PORT='5001'; `$env:MONGO_URI='mongodb://localhost:27017/backendDB'; Write-Host '🔐 Auth Service starting on port 5001...' -ForegroundColor Cyan; npm start" -WindowStyle Normal
Start-Sleep -Seconds 2

# ========================================
# 4. Start Module-5 (Admin + Chat Service) - Port 5003
# ========================================
Write-Host "[4/5] Starting Module-5 (Admin + Chat Service) on port 5003..." -ForegroundColor Yellow
$module5Path = Join-Path $rootDir "Module-5"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$module5Path'; `$env:PORT='5003'; `$env:MONGO_URI='mongodb://localhost:27017/module5'; Write-Host '💬 Admin + Chat Service starting on port 5003...' -ForegroundColor Cyan; node server.js" -WindowStyle Normal
Start-Sleep -Seconds 3

# ========================================
# 5. Start Frontend (React + Vite) - Port 3001
# ========================================
Write-Host "[5/5] Starting Frontend (React + Vite) on port 3001..." -ForegroundColor Yellow
$frontendPath = Join-Path $rootDir "frontend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendPath'; Write-Host '🎨 Frontend starting on port 3001...' -ForegroundColor Cyan; npm run dev" -WindowStyle Normal
Start-Sleep -Seconds 3

# ========================================
# Summary
# ========================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  All Services Started!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Service Status:" -ForegroundColor Cyan
Write-Host "  🤖 AI Engine (FastAPI):     http://localhost:8001" -ForegroundColor Green
Write-Host "  🔍 Matching Service:        http://localhost:5002" -ForegroundColor Green
Write-Host "  🔐 Auth Service:            http://localhost:5001" -ForegroundColor Green
Write-Host "  💬 Admin + Chat Service:    http://localhost:5003" -ForegroundColor Green
Write-Host "  🎨 Frontend (React):        http://localhost:3001" -ForegroundColor Green
Write-Host ""
Write-Host "Frontend URLs:" -ForegroundColor Cyan
Write-Host "  • Main App:                 http://localhost:3001" -ForegroundColor Gray
Write-Host "  • Login:                    http://localhost:3001/login" -ForegroundColor Gray
Write-Host "  • Register:                 http://localhost:3001/register" -ForegroundColor Gray
Write-Host ""
Write-Host "API Documentation:" -ForegroundColor Cyan
Write-Host "  • FastAPI Swagger UI:       http://localhost:8001/docs" -ForegroundColor Gray
Write-Host "  • FastAPI ReDoc:            http://localhost:8001/redoc" -ForegroundColor Gray
Write-Host ""
Write-Host "Health Checks:" -ForegroundColor Cyan
Write-Host "  • AI Engine:                http://localhost:8001/health" -ForegroundColor Gray
Write-Host "  • Matching Service:         http://localhost:5002/api/health" -ForegroundColor Gray
Write-Host "  • Auth Service:             http://localhost:5001/api/health" -ForegroundColor Gray
Write-Host "  • Admin + Chat Service:     http://localhost:5003/health" -ForegroundColor Gray
Write-Host ""
Write-Host "To stop all services, close the PowerShell windows or run:" -ForegroundColor Yellow
Write-Host "  Get-Process | Where-Object {`$_.ProcessName -like '*node*' -or `$_.ProcessName -like '*python*' -or `$_.ProcessName -like '*py*'} | Stop-Process -Force" -ForegroundColor Gray
Write-Host ""
Write-Host "Note: Each service runs in its own terminal window for easy monitoring." -ForegroundColor Yellow
Write-Host "      Frontend will automatically reload on code changes." -ForegroundColor Yellow
Write-Host ""


