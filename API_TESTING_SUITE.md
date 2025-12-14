# 🔥 ProVeloce Microservices - Complete API Testing Suite

## 📋 Table of Contents
1. [Service Overview](#service-overview)
2. [Module1 - Auth Service (Port 5001)](#module1---auth-service)
3. [Module-2 - Matching Service (Port 5002)](#module-2---matching-service)
4. [Module-2 AI Engine - FastAPI (Port 8001)](#module-2-ai-engine---fastapi)
5. [Module-5 - Admin + Chat Service (Port 5003)](#module-5---admin--chat-service)
6. [Postman Collection](#postman-collection)
7. [Automated Testing Scripts](#automated-testing-scripts)

---

## 🏗️ Service Overview

| Service | Port | Base URL | Description |
|---------|------|----------|-------------|
| **Module1** | 5001 | `http://localhost:5001` | Authentication & User Management |
| **Module-2** | 5002 | `http://localhost:5002` | Expert Matching Service |
| **Module-2 AI** | 8001 | `http://localhost:8001` | FastAPI AI Engine |
| **Module-5** | 5003 | `http://localhost:5003` | Admin Panel + Chat + Notifications |

---

## 🔐 Module1 - Auth Service (Port 5001)

### Health Check
```bash
curl http://localhost:5001/api/health
```

### User Signup
```bash
curl -X POST http://localhost:5001/api/auth/user/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    },
    "accessToken": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

### User Login
```bash
curl -X POST http://localhost:5001/api/auth/user/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Password123"
  }'
```

### Expert Signup
```bash
curl -X POST http://localhost:5001/api/auth/expert/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Expert",
    "email": "jane@example.com",
    "password": "Password123",
    "skills": ["JavaScript", "Node.js", "React"]
  }'
```

### Expert Login
```bash
curl -X POST http://localhost:5001/api/auth/expert/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane@example.com",
    "password": "Password123"
  }'
```

### Admin Login
```bash
curl -X POST http://localhost:5001/api/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin_password"
  }'
```

### Refresh Token
```bash
curl -X POST http://localhost:5001/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "your_refresh_token"
  }'
```

### Get Current User Profile
```bash
curl http://localhost:5001/api/user/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Update User Profile
```bash
curl -X PUT http://localhost:5001/api/user/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Updated"
  }'
```

### Get Current Expert Profile
```bash
curl http://localhost:5001/api/expert/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Update Expert Skills
```bash
curl -X PUT http://localhost:5001/api/expert/skills \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "skills": ["JavaScript", "TypeScript", "React", "Node.js"]
  }'
```

### Upload Verification Document
```bash
curl -X POST http://localhost:5001/api/expert/upload-verification \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "document=@/path/to/document.pdf"
```

### Admin - Approve Expert
```bash
curl -X POST http://localhost:5001/api/admin/experts/approve \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane@example.com"
  }'
```

---

## 🔍 Module-2 - Matching Service (Port 5002)

### Health Check
```bash
curl http://localhost:5002/api/health
```

### Get All Experts
```bash
curl http://localhost:5002/api/experts
```

### Get Experts with Filters
```bash
# Filter by skill
curl "http://localhost:5002/api/experts?skill=python"

# Filter by availability
curl "http://localhost:5002/api/experts?available=true"

# Combined filters
curl "http://localhost:5002/api/experts?skill=python&available=true"
```

### Get Recommended Experts
```bash
curl "http://localhost:5002/api/experts/recommended?task=build%20a%20REST%20API%20with%20Python"
```

### Get Expert by ID
```bash
curl http://localhost:5002/api/experts/1
```

### Match Experts (AI-Powered)
```bash
curl -X POST http://localhost:5002/api/match \
  -H "Content-Type: application/json" \
  -d '{
    "task_description": "Build a REST API with Python and FastAPI",
    "experts": [
      {
        "id": 1,
        "name": "Sarah Chen",
        "skills": ["Python", "FastAPI", "React"],
        "experience": "8 years",
        "availability": true
      },
      {
        "id": 2,
        "name": "John Doe",
        "skills": ["JavaScript", "Node.js"],
        "experience": "5 years",
        "availability": true
      }
    ]
  }'
```

**Response:**
```json
{
  "success": true,
  "task_description": "Build a REST API with Python and FastAPI",
  "count": 2,
  "matches": [
    {
      "expert": {
        "id": 1,
        "name": "Sarah Chen",
        "skills": ["Python", "FastAPI", "React"]
      },
      "score": 0.95
    },
    {
      "expert": {
        "id": 2,
        "name": "John Doe",
        "skills": ["JavaScript", "Node.js"]
      },
      "score": 0.45
    }
  ]
}
```

---

## 🤖 Module-2 AI Engine - FastAPI (Port 8001)

### Health Check
```bash
curl http://localhost:8001/health
```

### Root Endpoint
```bash
curl http://localhost:8001/
```

### Swagger UI Documentation
Open in browser: `http://localhost:8001/docs`

### ReDoc Documentation
Open in browser: `http://localhost:8001/redoc`

### Match Experts (Direct AI Engine)
```bash
curl -X POST http://localhost:8001/match \
  -H "Content-Type: application/json" \
  -d '{
    "task_description": "Build a REST API with Python",
    "experts": [
      {
        "id": 1,
        "name": "Expert 1",
        "skills": ["Python", "FastAPI"],
        "experience": "5 years",
        "availability": true
      }
    ]
  }'
```

---

## 💬 Module-5 - Admin + Chat Service (Port 5003)

### Health Check
```bash
curl http://localhost:5003/health
```

### Root Endpoint
```bash
curl http://localhost:5003/
```

### Authentication Routes

#### Register
```bash
curl -X POST http://localhost:5003/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

#### Login
```bash
curl -X POST http://localhost:5003/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123"
  }'
```

#### Get Profile
```bash
curl http://localhost:5003/api/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### User Routes

#### Get User Tasks
```bash
curl "http://localhost:5003/api/user/tasks?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Create Task
```bash
curl -X POST http://localhost:5003/api/user/tasks \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Build a website",
    "description": "Need a React website",
    "category": "Web Development",
    "budget": {
      "amount": 1000,
      "currency": "USD"
    }
  }'
```

#### Get User Payments
```bash
curl "http://localhost:5003/api/user/payments?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Admin Routes

#### Get Dashboard Analytics
```bash
curl "http://localhost:5003/api/admin/analytics?startDate=2024-01-01&endDate=2024-12-31" \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

#### Get All Users
```bash
curl "http://localhost:5003/api/admin/users?page=1&limit=20" \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

#### Get All Experts
```bash
curl "http://localhost:5003/api/admin/experts?page=1&limit=20" \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

#### Verify Expert
```bash
curl -X POST http://localhost:5003/api/admin/experts/:expertId/verify \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "notes": "Expert verified"
  }'
```

### Chat Routes

#### Get User Chats
```bash
curl "http://localhost:5003/api/chat/user?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Get Chat Messages
```bash
curl "http://localhost:5003/api/chat/:chatId/messages?page=1&limit=50" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Send Message
```bash
curl -X POST http://localhost:5003/api/chat/:chatId/messages \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Hello!",
    "messageType": "text"
  }'
```

### Notification Routes

#### Get Notifications
```bash
curl "http://localhost:5003/api/notifications?page=1&limit=20&unreadOnly=true" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Get Unread Count
```bash
curl http://localhost:5003/api/notifications/unread-count \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Mark as Read
```bash
curl -X POST http://localhost:5003/api/notifications/:notificationId/read \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## 📦 Postman Collection

### Import Instructions
1. Open Postman
2. Click "Import"
3. Select the `ProVeloce_API_Collection.json` file
4. All endpoints will be organized by service

### Environment Variables
Create a Postman environment with:
- `base_url_module1`: `http://localhost:5001`
- `base_url_module2`: `http://localhost:5002`
- `base_url_module5`: `http://localhost:5003`
- `base_url_ai`: `http://localhost:8001`
- `access_token`: (set after login)
- `refresh_token`: (set after login)
- `admin_token`: (set after admin login)

---

## 🤖 Automated Testing Scripts

### PowerShell Test Script
See `test-all-apis.ps1` for automated testing.

### Node.js Test Script
See `test-all-apis.js` for programmatic testing with axios.

---

## 🎯 Quick Test Commands

### Test All Health Endpoints
```powershell
# Module1
curl http://localhost:5001/api/health

# Module-2
curl http://localhost:5002/api/health

# Module-2 AI Engine
curl http://localhost:8001/health

# Module-5
curl http://localhost:5003/health
```

### Test Complete User Flow
```bash
# 1. Signup
curl -X POST http://localhost:5001/api/auth/user/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"Password123"}'

# 2. Login (save token)
TOKEN=$(curl -X POST http://localhost:5001/api/auth/user/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Password123"}' | jq -r '.data.accessToken')

# 3. Get Profile
curl http://localhost:5001/api/user/me \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📝 Notes

- All endpoints return JSON
- Authentication uses JWT Bearer tokens
- Rate limiting: Auth endpoints (5 req/15min), General (100 req/15min)
- Module1 and Module-5 require MongoDB
- Module-2 works independently with JSON files
- AI Engine (FastAPI) must be running for Module-2 matching to work

---

## 🐛 Troubleshooting

### Service Not Responding
1. Check if service is running: `netstat -ano | findstr ":PORT"`
2. Check service logs in terminal windows
3. Verify MongoDB is running (for Module1 & Module-5)

### Authentication Errors
1. Verify token is included in Authorization header
2. Check token expiration (access tokens expire in 15min)
3. Use refresh token to get new access token

### CORS Errors
- All services have CORS enabled for development
- In production, configure allowed origins

---

**Last Updated:** 2024-12-07
**Version:** 1.0.0




