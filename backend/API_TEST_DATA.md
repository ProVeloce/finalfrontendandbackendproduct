# 🧪 ProVeloce Unified Backend - API Test Data & Results

## Overview

This document contains test data for all API endpoints and their expected responses.

**Base URL:** `http://localhost:8000`

**Note:** MongoDB must be running for database-dependent endpoints to work.

---

## ✅ Working Endpoints (No Database Required)

### 1. Root Endpoint
```
GET /
```
**Response:**
```json
{
  "name": "ProVeloce Unified Backend",
  "version": "1.0.0",
  "status": "running",
  "environment": "development",
  "docs": "/docs",
  "redoc": "/redoc",
  "endpoints": {
    "auth": "/api/auth",
    "users": "/api/users",
    "experts": "/api/experts",
    "matching": "/api/match",
    "tasks": "/api/tasks",
    "chats": "/api/chats",
    "notifications": "/api/notifications",
    "admin": "/api/admin"
  }
}
```

### 2. Health Check
```
GET /health
GET /api/health
```
**Response:**
```json
{
  "status": "healthy",
  "service": "ProVeloce Unified Backend",
  "version": "1.0.0",
  "environment": "development",
  "database": "connected",
  "timestamp": "2025-12-14T04:48:00.000000"
}
```

### 3. AI Expert Matching (POST - No DB Required)
```
POST /api/match
Content-Type: application/json
```
**Test Data:**
```json
{
  "task_description": "Build a REST API with FastAPI and integrate machine learning models",
  "experts": [
    {
      "id": 1,
      "name": "Alice Python",
      "skills": ["Python", "FastAPI", "Machine Learning", "TensorFlow"],
      "experience": "5 years of backend development",
      "availability": true,
      "bio": "ML Engineer with expertise in NLP and computer vision"
    },
    {
      "id": 2,
      "name": "Bob JavaScript",
      "skills": ["JavaScript", "React", "Node.js", "Express"],
      "experience": "4 years of full stack development",
      "availability": true,
      "bio": "Full stack web developer specializing in React"
    },
    {
      "id": 3,
      "name": "Carol Data",
      "skills": ["Python", "Data Science", "Pandas", "SQL"],
      "experience": "3 years of data analysis",
      "availability": true,
      "bio": "Data analyst and Python developer"
    },
    {
      "id": 4,
      "name": "Dave Backend",
      "skills": ["Python", "Django", "REST API", "PostgreSQL"],
      "experience": "6 years of backend development",
      "availability": false,
      "bio": "Senior backend developer"
    }
  ]
}
```
**Response:**
```json
{
  "success": true,
  "task_description": "Build a REST API with FastAPI and integrate machine learning models",
  "count": 4,
  "matches": [
    {
      "expert": {
        "id": 1,
        "name": "Alice Python",
        "skills": ["Python", "FastAPI", "Machine Learning", "TensorFlow"],
        "experience": "5 years of backend development",
        "availability": true,
        "bio": "ML Engineer with expertise in NLP and computer vision"
      },
      "score": 0.4523
    },
    {
      "expert": {
        "id": 4,
        "name": "Dave Backend",
        "skills": ["Python", "Django", "REST API", "PostgreSQL"],
        "experience": "6 years of backend development",
        "availability": false,
        "bio": "Senior backend developer"
      },
      "score": 0.3281
    },
    ...
  ]
}
```

---

## 🔐 Authentication Endpoints (Require MongoDB)

### 4. User Signup
```
POST /api/auth/user/signup
Content-Type: application/json
```
**Test Data:**
```json
{
  "email": "testuser@example.com",
  "name": "Test User",
  "password": "Password123!"
}
```
**Expected Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh_token": "abc123...",
  "token_type": "bearer",
  "expires_in": 1800,
  "user": {
    "_id": "6759...",
    "email": "testuser@example.com",
    "name": "Test User",
    "role": "user",
    "profile_image": null,
    "is_active": true,
    "is_verified": false,
    "created_at": "2025-12-14T04:50:00.000000"
  }
}
```

### 5. User Login
```
POST /api/auth/user/login
Content-Type: application/json
```
**Test Data:**
```json
{
  "email": "testuser@example.com",
  "password": "Password123!"
}
```

### 6. Expert Signup
```
POST /api/auth/expert/signup
Content-Type: application/json
```
**Test Data:**
```json
{
  "email": "expert@example.com",
  "name": "Test Expert",
  "password": "Password123!",
  "skills": ["Python", "FastAPI", "Machine Learning", "Docker"]
}
```

### 7. Expert Login
```
POST /api/auth/expert/login
Content-Type: application/json
```
**Test Data:**
```json
{
  "email": "expert@example.com",
  "password": "Password123!"
}
```

### 8. Admin Login
```
POST /api/auth/admin/login
Content-Type: application/json
```
**Test Data:**
```json
{
  "email": "admin@proveloce.com",
  "password": "AdminPass123!"
}
```

### 9. General Login
```
POST /api/auth/login
Content-Type: application/json
```
**Test Data:**
```json
{
  "email": "testuser@example.com",
  "password": "Password123!",
  "user_type": "user"
}
```

### 10. Refresh Token
```
POST /api/auth/refresh
POST /api/auth/refresh-token
Content-Type: application/json
```
**Test Data:**
```json
{
  "refresh_token": "your-refresh-token-here"
}
```

### 11. Logout
```
POST /api/auth/logout
Authorization: Bearer <access_token>
Content-Type: application/json
```
**Test Data:**
```json
{
  "refresh_token": "your-refresh-token-here"
}
```

---

## 👤 User Endpoints (Require Auth + MongoDB)

### 12. Get Current User Profile
```
GET /api/users/me
Authorization: Bearer <access_token>
```

### 13. Get User Profile
```
GET /api/users/profile
Authorization: Bearer <access_token>
```

### 14. Update User Profile
```
PUT /api/users/profile
Authorization: Bearer <access_token>
Content-Type: application/json
```
**Test Data:**
```json
{
  "name": "Updated Name"
}
```

### 15. Get User by ID
```
GET /api/users/{user_id}
Authorization: Bearer <access_token>
```

---

## 🎓 Expert Endpoints (Some Public, Some Require Auth)

### 16. Get All Experts (Public)
```
GET /api/experts
GET /api/experts?skill=Python&available=true
```

### 17. Get Recommended Experts (Public)
```
GET /api/experts/recommended?task=Build%20a%20mobile%20app&limit=10
```

### 18. Get Expert by ID (Public)
```
GET /api/experts/{expert_id}
```

### 19. Get Current Expert Profile (Expert Auth)
```
GET /api/experts/me
Authorization: Bearer <expert_access_token>
```

### 20. Update Expert Profile (Expert Auth)
```
PUT /api/experts/me
Authorization: Bearer <expert_access_token>
Content-Type: application/json
```
**Test Data:**
```json
{
  "name": "Updated Expert Name",
  "bio": "Experienced full-stack developer with 5+ years in Python and FastAPI",
  "hourly_rate": 75.0,
  "availability": true
}
```

### 21. Update Expert Skills (Expert Auth)
```
PUT /api/experts/skills
Authorization: Bearer <expert_access_token>
Content-Type: application/json
```
**Test Data:**
```json
{
  "skills": ["Python", "FastAPI", "Machine Learning", "Docker", "Kubernetes", "AWS"]
}
```

### 22. Upload Verification Document (Expert Auth)
```
POST /api/experts/upload-verification
Authorization: Bearer <expert_access_token>
Content-Type: multipart/form-data
```
**Test Data:**
- file: PDF or image file

---

## 🤖 AI Matching Endpoints

### 23. Match Experts with Task (Public)
```
POST /api/match
Content-Type: application/json
```
**Test Data:** (See #3 above)

### 24. Get Matched Experts from Database
```
GET /api/match/experts?task=machine%20learning%20python&limit=10
```

### 25. Batch Match Multiple Tasks
```
POST /api/match/batch
Content-Type: application/json
```
**Test Data:**
```json
{
  "tasks": [
    "Build a machine learning model for image classification",
    "Create a React dashboard with charts",
    "Set up CI/CD pipeline with Docker and Kubernetes"
  ]
}
```

---

## 📋 Task Endpoints (Require User Auth + MongoDB)

### 26. Create Task
```
POST /api/tasks
Authorization: Bearer <access_token>
Content-Type: application/json
```
**Test Data:**
```json
{
  "title": "Build Analytics Dashboard",
  "description": "Create a modern dashboard with real-time charts, user analytics, and data export functionality",
  "category": "Web Development",
  "budget": {
    "amount": 2500.00,
    "currency": "USD"
  },
  "deadline": "2025-02-15T00:00:00Z"
}
```

### 27. Get User Tasks
```
GET /api/tasks
GET /api/tasks?status=open
Authorization: Bearer <access_token>
```

### 28. Get Task by ID
```
GET /api/tasks/{task_id}
Authorization: Bearer <access_token>
```

### 29. Update Task
```
PUT /api/tasks/{task_id}
Authorization: Bearer <access_token>
Content-Type: application/json
```
**Test Data:**
```json
{
  "title": "Updated Dashboard Project",
  "description": "Enhanced dashboard with ML-powered insights",
  "status": "in_progress"
}
```

### 30. Assign Task to Expert
```
POST /api/tasks/{task_id}/assign?expert_id={expert_id}
Authorization: Bearer <access_token>
```

### 31. Delete Task
```
DELETE /api/tasks/{task_id}
Authorization: Bearer <access_token>
```

---

## 💬 Chat Endpoints (Require Auth + MongoDB)

### 32. Create or Get Chat
```
POST /api/chats/create
Authorization: Bearer <access_token>
Content-Type: application/json
```
**Test Data:**
```json
{
  "participant_id": "expert_user_id_here",
  "chat_type": "user-expert",
  "title": "Dashboard Project Discussion"
}
```

### 33. Get User Chats
```
GET /api/chats/user
Authorization: Bearer <access_token>
```

### 34. Get Chat by ID
```
GET /api/chats/{chat_id}
Authorization: Bearer <access_token>
```

### 35. Archive Chat
```
POST /api/chats/{chat_id}/archive
Authorization: Bearer <access_token>
```

### 36. Admin Join Chat
```
POST /api/chats/{chat_id}/admin-join
Authorization: Bearer <admin_access_token>
```

### 37. Get Chat Messages
```
GET /api/chats/{chat_id}/messages
Authorization: Bearer <access_token>
```

### 38. Send Message
```
POST /api/chats/{chat_id}/messages
Authorization: Bearer <access_token>
Content-Type: application/json
```
**Test Data:**
```json
{
  "content": "Hello! I'm interested in discussing the project requirements.",
  "message_type": "text"
}
```

### 39. Update Message
```
PUT /api/chats/{chat_id}/messages/{message_id}
Authorization: Bearer <access_token>
Content-Type: application/json
```
**Test Data:**
```json
{
  "content": "Updated message content"
}
```

### 40. Delete Message
```
DELETE /api/chats/{chat_id}/messages/{message_id}
Authorization: Bearer <access_token>
```

### 41. Mark Messages as Read
```
POST /api/chats/{chat_id}/messages/read
Authorization: Bearer <access_token>
```

### 42. Upload Chat Attachment
```
POST /api/chats/upload
Authorization: Bearer <access_token>
Content-Type: multipart/form-data
```

---

## 🔔 Notification Endpoints (Require Auth + MongoDB)

### 43. Get Notifications
```
GET /api/notifications
GET /api/notifications?include_archived=true
Authorization: Bearer <access_token>
```

### 44. Get Unread Count
```
GET /api/notifications/unread-count
Authorization: Bearer <access_token>
```

### 45. Mark Notification as Read
```
POST /api/notifications/{notification_id}/read
Authorization: Bearer <access_token>
```

### 46. Mark All as Read
```
POST /api/notifications/read-all
Authorization: Bearer <access_token>
```

### 47. Archive Notification
```
POST /api/notifications/{notification_id}/archive
Authorization: Bearer <access_token>
```

### 48. Create Notification (Admin Only)
```
POST /api/notifications/create
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```
**Test Data:**
```json
{
  "recipient": "user_id_here",
  "type": "announcement",
  "title": "New Feature Available",
  "message": "Check out our new AI matching feature!",
  "redirect_url": "https://app.proveloce.com/features"
}
```

---

## 👑 Admin Endpoints (Require Admin Auth + MongoDB)

### 49. Get Analytics
```
GET /api/admin/analytics
Authorization: Bearer <admin_access_token>
```

### 50. Get Custom Analytics
```
GET /api/admin/analytics/custom?start_date=2025-01-01T00:00:00Z&end_date=2025-12-31T23:59:59Z
Authorization: Bearer <admin_access_token>
```

### 51. Get Audit Logs
```
GET /api/admin/audit-logs
GET /api/admin/audit-logs?action=update_user&resource=users
Authorization: Bearer <admin_access_token>
```

### 52. Get All Users
```
GET /api/admin/users
GET /api/admin/users?role=user&is_active=true
Authorization: Bearer <admin_access_token>
```

### 53. Get User by ID (Admin)
```
GET /api/admin/users/{user_id}
Authorization: Bearer <admin_access_token>
```

### 54. Update User (Admin)
```
PUT /api/admin/users/{user_id}
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```
**Test Data:**
```json
{
  "first_name": "Updated",
  "last_name": "Name",
  "role": "user",
  "is_active": true
}
```

### 55. Delete User (Admin)
```
DELETE /api/admin/users/{user_id}
Authorization: Bearer <admin_access_token>
```

### 56. Get All Experts (Admin)
```
GET /api/admin/experts
GET /api/admin/experts?verification_status=pending
Authorization: Bearer <admin_access_token>
```

### 57. Get Expert (Admin)
```
GET /api/admin/experts/{expert_id}
Authorization: Bearer <admin_access_token>
```

### 58. Verify Expert
```
POST /api/admin/experts/{expert_id}/verify?status=approved&reason=Credentials%20verified
Authorization: Bearer <admin_access_token>
```

### 59. Get All Tasks (Admin)
```
GET /api/admin/tasks
GET /api/admin/tasks?status=open
Authorization: Bearer <admin_access_token>
```

### 60. Get Task (Admin)
```
GET /api/admin/tasks/{task_id}
Authorization: Bearer <admin_access_token>
```

### 61. Update Task (Admin)
```
PUT /api/admin/tasks/{task_id}?status=completed
Authorization: Bearer <admin_access_token>
```

### 62. Get Disputes
```
GET /api/admin/disputes
GET /api/admin/disputes?status=open
Authorization: Bearer <admin_access_token>
```

### 63. Get Dispute
```
GET /api/admin/disputes/{dispute_id}
Authorization: Bearer <admin_access_token>
```

### 64. Resolve Dispute
```
POST /api/admin/disputes/{dispute_id}/resolve
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```
**Test Data:**
```json
{
  "resolution": "partial-refund",
  "resolution_details": "After review, a partial refund has been issued due to incomplete deliverables.",
  "refund_amount": 250.00
}
```

### 65. Assign Dispute
```
POST /api/admin/disputes/{dispute_id}/assign
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```
**Test Data:**
```json
{
  "admin_id": "admin_user_id_here"
}
```

### 66. Send Mass Notification
```
POST /api/admin/notifications/mass
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```
**Test Data:**
```json
{
  "recipient_ids": ["user_id_1", "user_id_2", "user_id_3"],
  "title": "Platform Update",
  "message": "We have exciting new features! Check them out now.",
  "type": "announcement",
  "redirect_url": "https://app.proveloce.com/updates"
}
```

---

## 🧪 Quick Test Commands (PowerShell)

### Test Root & Health (No DB Required)
```powershell
# Root
Invoke-WebRequest -Uri "http://localhost:8000/" -UseBasicParsing | Select-Object -ExpandProperty Content

# Health
Invoke-WebRequest -Uri "http://localhost:8000/health" -UseBasicParsing | Select-Object -ExpandProperty Content
```

### Test AI Matching (No DB Required)
```powershell
$body = @{
    task_description = "Build a machine learning model"
    experts = @(
        @{id=1; name="Alice"; skills=@("Python","ML"); experience="5 years"; availability=$true}
        @{id=2; name="Bob"; skills=@("JavaScript","React"); experience="3 years"; availability=$true}
    )
} | ConvertTo-Json -Depth 5

Invoke-WebRequest -Uri "http://localhost:8000/api/match" -Method POST -Body $body -ContentType "application/json" -UseBasicParsing | Select-Object -ExpandProperty Content
```

### Test User Signup (Requires MongoDB)
```powershell
$body = @{
    email = "test@example.com"
    name = "Test User"
    password = "Password123!"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:8000/api/auth/user/signup" -Method POST -Body $body -ContentType "application/json" -UseBasicParsing | Select-Object -ExpandProperty Content
```

---

## 📊 Summary

| Category | Endpoints | Requires DB | Requires Auth |
|----------|-----------|-------------|---------------|
| Root & Health | 3 | ❌ | ❌ |
| Authentication | 8 | ✅ | ❌ |
| Users | 5 | ✅ | ✅ |
| Experts (Public) | 4 | ✅ | ❌ |
| Experts (Auth) | 4 | ✅ | ✅ Expert |
| AI Matching | 3 | ⚠️ Partial | ❌ |
| Tasks | 6 | ✅ | ✅ |
| Chat | 11 | ✅ | ✅ |
| Notifications | 6 | ✅ | ✅ |
| Admin | 18 | ✅ | ✅ Admin |

**Total Endpoints: 68**

---

## 🚀 Running Tests

1. **Start MongoDB** (required for most endpoints)
2. **Start the server:**
   ```bash
   cd backend
   py -m uvicorn main:app --reload --port 8000
   ```
3. **Run test script:**
   ```powershell
   powershell -ExecutionPolicy Bypass -File test_all_apis.ps1
   ```
4. **Or use Swagger UI:** http://localhost:8000/docs
