# 🚀 Quick Start Guide - ProVeloce Full Stack

## ✅ Easiest Way: Start Everything at Once

### Option 1: Unified Script (Recommended)

```powershell
.\start-full-stack.ps1
```

This single command will:
- ✅ Start all 4 backend microservices
- ✅ Start the frontend
- ✅ Open separate terminal windows for each service
- ✅ Display all service URLs

**That's it!** Then open http://localhost:3001 in your browser.

---

## 📋 Manual Start (If You Prefer)

### Step 1: Start Backend Services

#### Terminal 1 - AI Engine (FastAPI)
```powershell
cd Module-2\ai_engine
$env:PORT='8001'
py app.py
```

#### Terminal 2 - Matching Service
```powershell
cd Module-2
$env:PORT='5002'
$env:AI_ENGINE_URL='http://localhost:8001'
npm start
```

#### Terminal 3 - Auth Service
```powershell
cd Module1
$env:PORT='5001'
$env:MONGO_URI='mongodb://localhost:27017/backendDB'
npm start
```

#### Terminal 4 - Admin + Chat Service
```powershell
cd Module-5
$env:PORT='5003'
$env:MONGO_URI='mongodb://localhost:27017/module5'
node server.js
```

### Step 2: Start Frontend

#### Terminal 5 - Frontend
```powershell
cd frontend
npm run dev
```

---

## 🎯 Service URLs

Once everything is running:

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:3001 | Main application |
| **Auth Service** | http://localhost:5001 | Authentication APIs |
| **Matching Service** | http://localhost:5002 | Expert matching APIs |
| **AI Engine** | http://localhost:8001 | FastAPI AI engine |
| **Admin Service** | http://localhost:5003 | Admin + Chat APIs |

---

## ✅ Verify Everything is Running

### Check Ports
```powershell
netstat -ano | findstr ":3001 :5001 :5002 :5003 :8001"
```

You should see all 5 ports listening.

### Test Health Endpoints
```powershell
# Frontend
curl http://localhost:3001

# Auth Service
curl http://localhost:5001/api/health

# Matching Service
curl http://localhost:5002/api/health

# AI Engine
curl http://localhost:8001/health

# Admin Service
curl http://localhost:5003/health
```

---

## 🛑 Stop All Services

### Option 1: Close Terminal Windows
Just close all the PowerShell windows.

### Option 2: Kill All Processes
```powershell
Get-Process | Where-Object {$_.ProcessName -like '*node*' -or $_.ProcessName -like '*python*' -or $_.ProcessName -like '*py*'} | Stop-Process -Force
```

---

## ⚠️ Prerequisites

Before starting, make sure you have:

1. **Node.js** installed (v14+)
   ```powershell
   node --version
   ```

2. **Python** installed (3.8+)
   ```powershell
   py --version
   ```

3. **MongoDB** running (for Module1 & Module-5)
   ```powershell
   Get-Service MongoDB
   ```

4. **Dependencies installed**
   - Backend: Already installed ✅
   - Frontend: Run `cd frontend && npm install` if needed

---

## 🐛 Troubleshooting

### Port Already in Use
If a port is already in use:
```powershell
# Find what's using the port
netstat -ano | findstr ":5001"

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### MongoDB Not Running
If Module1 or Module-5 fail to start:
1. Start MongoDB service
2. Or use MongoDB Atlas (cloud) and update connection string

### Frontend Won't Start
```powershell
cd frontend
npm install
npm run dev
```

### Services Not Connecting
1. Check all services are running
2. Check browser console for errors
3. Verify proxy configuration in `frontend/vite.config.ts`

---

## 📝 Quick Reference

### Start Everything
```powershell
.\start-full-stack.ps1
```

### Start Only Backends
```powershell
.\start-all-servers.ps1
```

### Start Only Frontend
```powershell
cd frontend
npm run dev
```

---

## 🎉 You're Ready!

Once all services are running:
1. Open http://localhost:3001
2. Register a new account
3. Login and explore!

**Happy coding! 🚀**


