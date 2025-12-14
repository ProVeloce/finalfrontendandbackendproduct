# ProVeloce Unified Backend

## Overview

This is the unified FastAPI backend for ProVeloce that combines ALL modules into a single application.

**Important:** This is the **ONLY** backend you need to run. All APIs are accessible from `http://localhost:8000`.

## Quick Start

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure Environment

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Make sure MongoDB is running and update `MONGO_URI` if needed.

### 3. Run the Server

```bash
# Option 1: Using Python directly
python main.py

# Option 2: Using uvicorn
uvicorn main:app --reload --port 8000
```

### 4. Access the API

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc
- **OpenAPI JSON:** http://localhost:8000/openapi.json

## API Modules

All endpoints are available under a single localhost (http://localhost:8000):

| Module | Prefix | Description |
|--------|--------|-------------|
| Authentication | `/api/auth` | User/Expert registration, login, JWT tokens |
| Users | `/api/users` | User profile management |
| Experts | `/api/experts` | Expert profiles, skills, verification |
| AI Matching | `/api/match` | AI-powered expert matching |
| Tasks | `/api/tasks` | Task creation and management |
| Chat | `/api/chats` | Messaging between users and experts |
| Notifications | `/api/notifications` | User notifications |
| Admin | `/api/admin` | Platform administration, analytics |

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### Get a Token

1. Register: `POST /api/auth/user/signup` or `POST /api/auth/expert/signup`
2. Login: `POST /api/auth/user/login` or `POST /api/auth/expert/login`
3. Use the returned `access_token` in subsequent requests

## Project Structure

```
backend/
├── main.py                    # SINGLE entry point - run this!
├── requirements.txt           # Python dependencies
├── .env                       # Environment configuration
├── uploads/                   # Uploaded files
└── app/
    ├── config/
    │   ├── settings.py        # Application settings
    │   └── database.py        # MongoDB connection
    ├── models/                # Pydantic models
    │   ├── user.py
    │   ├── expert.py
    │   ├── task.py
    │   ├── chat.py
    │   ├── notification.py
    │   ├── matching.py
    │   └── admin.py
    ├── routers/              # API routes (APIRouter)
    │   ├── auth.py           # /api/auth
    │   ├── users.py          # /api/users
    │   ├── experts.py        # /api/experts
    │   ├── matching.py       # /api/match
    │   ├── tasks.py          # /api/tasks
    │   ├── chats.py          # /api/chats
    │   ├── notifications.py  # /api/notifications
    │   └── admin.py          # /api/admin
    ├── services/             # Business logic
    │   ├── auth_service.py
    │   ├── matching_service.py
    │   ├── notification_service.py
    │   └── audit_service.py
    └── middleware/           # Middleware & auth
        ├── auth.py
        └── rate_limit.py
```

## Key Features

✅ **Single FastAPI Instance** - Only one `FastAPI()` app exists  
✅ **Unified Swagger** - All endpoints visible at `/docs`  
✅ **Single Port** - Everything runs on `localhost:8000`  
✅ **Modular Routers** - Each module uses `APIRouter()`  
✅ **JWT Authentication** - Secure token-based auth  
✅ **Role-Based Access** - User, Expert, Admin roles  
✅ **AI Matching** - TF-IDF powered expert matching  
✅ **MongoDB** - Async database operations with Motor  
✅ **Rate Limiting** - Built-in request rate limiting  
✅ **CORS** - Configurable cross-origin requests  

## API Examples

### Register a User
```bash
curl -X POST http://localhost:8000/api/auth/user/signup \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "name": "Test User", "password": "Password123"}'
```

### Login
```bash
curl -X POST http://localhost:8000/api/auth/user/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "Password123"}'
```

### Get Expert Recommendations (AI Matching)
```bash
curl -X GET "http://localhost:8000/api/experts/recommended?task=Build%20a%20mobile%20app"
```

### Match Experts with Custom List
```bash
curl -X POST http://localhost:8000/api/match \
  -H "Content-Type: application/json" \
  -d '{
    "task_description": "Build a React dashboard",
    "experts": [
      {"id": 1, "name": "John", "skills": ["React", "JavaScript"]},
      {"id": 2, "name": "Jane", "skills": ["Python", "Django"]}
    ]
  }'
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 8000 |
| `MONGO_URI` | MongoDB connection string | mongodb://localhost:27017 |
| `DATABASE_NAME` | Database name | proveloce |
| `JWT_SECRET_KEY` | Secret for JWT tokens | (change in production!) |
| `DEBUG` | Enable debug mode | true |
| `CORS_ORIGINS` | Allowed origins (comma-separated) | localhost |

## Validation Checklist

- [x] `/docs` loads without errors
- [x] All endpoints return valid responses
- [x] No 404s due to missing router imports
- [x] Dependency injection works across modules
- [x] CORS middleware applied globally
- [x] Rate limiting applied globally
- [x] Authentication works across all protected routes

## Migrating from Old Structure

The old structure had multiple servers:
- Module1 (port 5001) ❌
- Module-2 (port 5002) ❌
- Module-5 (port 5003) ❌
- AI Engine (port 8001) ❌

Now everything is unified:
- **Single Server (port 8000)** ✅

All old endpoints are available with the same paths, just on port 8000.
