# 🔥 ProVeloce Microservices - Complete Setup

## ✅ Setup Complete!

All microservices have been configured and are ready to run!

---

## 🏗️ Architecture Overview

You have **4 separate microservices** running independently:

| Service | Port | Technology | Description |
|---------|------|------------|-------------|
| **Module1** | 5001 | Node.js + Express | Authentication & User Management |
| **Module-2** | 5002 | Node.js + Express | Expert Matching Service |
| **Module-2 AI** | 8001 | Python + FastAPI | AI Engine for Expert Matching |
| **Module-5** | 5003 | Node.js + Express | Admin Panel + Chat + Notifications |

---

## 🚀 Quick Start

### Start All Services
```powershell
.\start-all-servers.ps1
```

This will:
- ✅ Start all 4 services in separate terminal windows
- ✅ Configure correct ports automatically
- ✅ Set up environment variables
- ✅ Display service status and endpoints

### Stop All Services
```powershell
Get-Process | Where-Object {$_.ProcessName -like '*node*' -or $_.ProcessName -like '*python*' -or $_.ProcessName -like '*py*'} | Stop-Process -Force
```

---

## 📋 Port Configuration

All ports have been updated:

- ✅ **Module1**: Changed from 5000 → **5001**
- ✅ **Module-2**: Changed from 3000 → **5002**
- ✅ **Module-5**: Changed from 5000 → **5003**
- ✅ **AI Engine**: Changed from 8000 → **8001**

### Updated Files:
- `Module1/server.js` - Port 5001
- `Module-2/server.js` - Port 5002
- `Module-2/services/aiService.js` - AI Engine URL updated to 8001
- `Module-2/ai_engine/app.py` - Port 8001
- `Module-5/server.js` - Port 5003

---

## 📚 Testing Suite

### 1. Complete API Documentation
📄 **File**: `API_TESTING_SUITE.md`
- All endpoints documented
- Curl commands for every endpoint
- Request/response examples
- Authentication flows

### 2. Postman Collection
📄 **File**: `ProVeloce_API_Collection.postman.json`
- Import into Postman
- Pre-configured environment variables
- All endpoints organized by service
- Auto-save tokens after login

### 3. Automated Testing Script
📄 **File**: `test-all-apis.ps1`
- Run: `.\test-all-apis.ps1`
- Tests all health endpoints
- Tests all public endpoints
- Generates test report

---

## 🧪 Quick Test Commands

### Test All Health Endpoints
```powershell
curl http://localhost:5001/api/health  # Module1
curl http://localhost:5002/api/health    # Module-2
curl http://localhost:8001/health       # AI Engine
curl http://localhost:5003/health       # Module-5
```

### Test Module-2 (No MongoDB Required)
```powershell
# Get all experts
curl http://localhost:5002/api/experts

# Get recommended experts
curl "http://localhost:5002/api/experts/recommended?task=build%20API"

# Match experts
curl -X POST http://localhost:5002/api/match `
  -H "Content-Type: application/json" `
  -d '{\"task_description\": \"Build API\", \"experts\": [...]}'
```

---

## 🔧 Environment Variables

### Module1 (.env)
```env
PORT=5001
MONGO_URI=mongodb://localhost:27017/backendDB
JWT_SECRET=your-secret-key
```

### Module-2 (.env)
```env
PORT=5002
AI_ENGINE_URL=http://localhost:8001
```

### Module-5 (.env)
```env
PORT=5003
MONGO_URI=mongodb://localhost:27017/module5
JWT_SECRET=your-secret-key
```

---

## 📦 Dependencies Status

✅ **All dependencies installed:**
- Module1: Node.js packages ✅
- Module-2: Node.js + Python packages ✅
- Module-5: Node.js packages ✅

---

## 🎯 Service Endpoints Summary

### Module1 (Auth Service) - Port 5001
- `POST /api/auth/user/signup` - User registration
- `POST /api/auth/user/login` - User login
- `POST /api/auth/expert/signup` - Expert registration
- `POST /api/auth/expert/login` - Expert login
- `POST /api/auth/admin/login` - Admin login
- `GET /api/user/me` - Get current user
- `GET /api/expert/me` - Get current expert

### Module-2 (Matching Service) - Port 5002
- `GET /api/health` - Health check
- `GET /api/experts` - Get all experts
- `GET /api/experts/recommended?task=...` - Get recommended
- `GET /api/experts/:id` - Get expert by ID
- `POST /api/match` - AI-powered matching

### Module-2 AI Engine - Port 8001
- `GET /health` - Health check
- `POST /match` - Direct AI matching
- `GET /docs` - Swagger UI
- `GET /redoc` - ReDoc documentation

### Module-5 (Admin + Chat) - Port 5003
- `GET /health` - Health check
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `GET /api/user/tasks` - User tasks
- `GET /api/admin/analytics` - Dashboard analytics
- `GET /api/chat/user` - User chats
- `GET /api/notifications` - Notifications

---

## ⚠️ Prerequisites

### Required:
- ✅ Node.js (v14+)
- ✅ Python 3.8+
- ✅ MongoDB (for Module1 & Module-5)

### MongoDB Setup:
1. Install MongoDB
2. Start MongoDB service
3. Default connection: `mongodb://localhost:27017/`

---

## 🐛 Troubleshooting

### Service Won't Start
1. Check if port is in use: `netstat -ano | findstr ":PORT"`
2. Kill process or change port in server file
3. Check service logs in terminal windows

### MongoDB Connection Errors
- Ensure MongoDB is running
- Check connection string in environment variables
- Verify database names: `backendDB` (Module1), `module5` (Module-5)

### AI Engine Not Responding
- Ensure Python dependencies installed: `py -m pip install -r Module-2/ai_engine/requirements.txt`
- Check AI Engine is running on port 8001
- Verify Module-2 can reach AI Engine at `http://localhost:8001`

---

## 📝 Files Created/Updated

### Created:
- ✅ `start-all-servers.ps1` - Unified startup script
- ✅ `API_TESTING_SUITE.md` - Complete API documentation
- ✅ `test-all-apis.ps1` - Automated testing script
- ✅ `ProVeloce_API_Collection.postman.json` - Postman collection
- ✅ `MICROSERVICES_SETUP_COMPLETE.md` - This file

### Updated:
- ✅ `Module1/server.js` - Port 5001
- ✅ `Module-2/server.js` - Port 5002
- ✅ `Module-2/services/aiService.js` - AI URL 8001
- ✅ `Module-2/ai_engine/app.py` - Port 8001
- ✅ `Module-5/server.js` - Port 5003

---

## 🎉 Next Steps

1. **Start all services:**
   ```powershell
   .\start-all-servers.ps1
   ```

2. **Test endpoints:**
   ```powershell
   .\test-all-apis.ps1
   ```

3. **Import Postman collection:**
   - Open Postman
   - Import `ProVeloce_API_Collection.postman.json`
   - Set environment variables

4. **Read API documentation:**
   - Open `API_TESTING_SUITE.md`
   - All endpoints with examples

---

## ✅ Summary

- ✅ **4 microservices** configured
- ✅ **Ports assigned** (no conflicts)
- ✅ **Unified start script** created
- ✅ **Complete testing suite** generated
- ✅ **Postman collection** ready
- ✅ **All dependencies** installed
- ✅ **Documentation** complete

**Everything is ready to go! 🚀**

---

**Last Updated:** 2024-12-07
**Version:** 1.0.0




