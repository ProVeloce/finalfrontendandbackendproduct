# 🚀 ProVeloce Full-Stack Setup Guide

## Overview

ProVeloce is now a complete full-stack application with:
- **Frontend**: React + TypeScript + Vite
- **Backend**: FastAPI + Python
- **Database**: MongoDB
- **Authentication**: JWT + Google OAuth

---

## 📋 Prerequisites

1. **Node.js** (v18+)
2. **Python** (v3.10+)
3. **MongoDB** (local or MongoDB Atlas)
4. **Google Cloud Console** account (for OAuth)

---

## 🔧 Setup Instructions

### 1. Backend Setup

```powershell
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt
```

### 2. MongoDB Setup

**Option A: Local MongoDB**
1. Install MongoDB Community Server: https://www.mongodb.com/try/download/community
2. Start MongoDB service
3. Default connection: `mongodb://localhost:27017`

**Option B: MongoDB Atlas (Cloud)**
1. Create account at https://www.mongodb.com/atlas
2. Create a cluster (free tier available)
3. Get connection string
4. Update `MONGO_URI` in `.env`

### 3. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Navigate to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth 2.0 Client IDs**
5. Configure OAuth consent screen (External, Test mode is fine for development)
6. Create OAuth 2.0 Client ID:
   - Application type: **Web application**
   - Name: **ProVeloce**
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:8000/api/auth/google/callback`
7. Copy the **Client ID** and **Client Secret**

### 4. Configure Environment Variables

**Backend `.env`:**
```env
# MongoDB Connection
MONGO_URI=mongodb://localhost:27017
DATABASE_NAME=proveloce

# JWT Authentication
JWT_SECRET_KEY=your-super-secret-key-change-in-production
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Google OAuth (REQUIRED for Google Sign-In)
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:8000/api/auth/google/callback

# Frontend URL
FRONTEND_URL=http://localhost:3000

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:5173
```

### 5. Frontend Setup

```powershell
# Navigate to frontend
cd frontend

# Install dependencies
npm install
```

---

## 🚀 Running the Application

### Terminal 1: Start Backend
```powershell
cd backend
.\venv\Scripts\Activate.ps1
py -m uvicorn main:app --reload --port 8000
```

### Terminal 2: Start Frontend
```powershell
cd frontend
npm run dev
```

---

## 🌐 Access Points

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| Swagger Docs | http://localhost:8000/docs |
| ReDoc | http://localhost:8000/redoc |

---

## 🔐 Authentication

### Traditional Login
- Email + Password authentication
- Separate flows for Users, Experts, and Admins

### Google OAuth
- Click "Continue with Google" on login page
- Works for Users and Experts
- Automatically creates account on first login

---

## 📁 Project Structure

```
proveloceoverallbackend/
├── backend/
│   ├── app/
│   │   ├── config/          # Settings, Database
│   │   ├── models/          # Pydantic models
│   │   ├── routers/         # API endpoints
│   │   ├── services/        # Business logic
│   │   └── middleware/      # Auth, Rate limiting
│   ├── main.py              # FastAPI entry point
│   └── .env                 # Environment config
│
├── frontend/
│   ├── src/
│   │   ├── api/             # API client & endpoints
│   │   ├── components/      # Reusable UI components
│   │   ├── layouts/         # Page layouts
│   │   ├── pages/           # Route pages
│   │   ├── store/           # Zustand stores
│   │   └── types/           # TypeScript types
│   └── .env                 # Frontend config
```

---

## 🛠️ API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/user/signup` | User registration |
| POST | `/api/auth/user/login` | User login |
| POST | `/api/auth/expert/signup` | Expert registration |
| POST | `/api/auth/expert/login` | Expert login |
| POST | `/api/auth/admin/login` | Admin login |
| GET | `/api/auth/google/login` | Get Google OAuth URL |
| GET | `/api/auth/google/callback` | OAuth callback |
| GET | `/api/auth/google/status` | Check OAuth status |
| POST | `/api/auth/refresh` | Refresh tokens |
| POST | `/api/auth/logout` | Logout |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/me` | Get current user |
| PUT | `/api/users/profile` | Update profile |

### Experts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/experts` | List experts |
| GET | `/api/experts/me` | Get current expert |
| PUT | `/api/experts/me` | Update expert profile |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks` | List tasks |
| GET | `/api/tasks/{id}` | Get task |
| PUT | `/api/tasks/{id}` | Update task |

### AI Matching
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/match` | Match experts to task |
| GET | `/api/match/experts` | Get matched experts |

---

## ✅ Verification

1. **Backend Health Check**: http://localhost:8000/health
2. **API Documentation**: http://localhost:8000/docs
3. **Frontend**: http://localhost:3000
4. **Google OAuth Status**: http://localhost:8000/api/auth/google/status

---

## 🐛 Troubleshooting

### MongoDB Connection Failed
- Ensure MongoDB is running
- Check `MONGO_URI` in `.env`
- Try: `mongosh` to verify connection

### Google OAuth Not Working
- Verify Client ID and Secret are correct
- Check redirect URIs match exactly
- Ensure OAuth consent screen is configured

### CORS Errors
- Add frontend URL to `CORS_ORIGINS` in backend `.env`
- Restart backend after changes

### Frontend Not Loading
- Check if backend is running on port 8000
- Verify Vite proxy is configured in `vite.config.ts`

---

## 📧 Test Accounts

### Create via Signup
- Go to http://localhost:3000/register
- Create User or Expert account

### Create via Google
- Click "Continue with Google" on login page
- Sign in with any Google account

---

## 🎉 You're All Set!

The ProVeloce platform is now ready for development and testing.
For production deployment, remember to:
1. Change all secret keys
2. Use HTTPS
3. Configure proper OAuth redirect URIs
4. Use MongoDB Atlas or secure MongoDB instance
