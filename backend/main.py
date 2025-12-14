"""
ProVeloce Unified Backend Server

This is the SINGLE entry point for the entire backend API.
All modules are unified under ONE FastAPI application.

Run with: uvicorn main:app --reload --port 8000

Access Swagger UI at: http://localhost:8000/docs
Access ReDoc at: http://localhost:8000/redoc
"""

import os
import sys
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
import uvicorn

# Add app to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.config.settings import settings
from app.config.database import Database
from app.middleware.rate_limit import RateLimitMiddleware, RequestLoggingMiddleware

# Import all routers
from app.routers.auth import router as auth_router
from app.routers.users import router as users_router
from app.routers.experts import router as experts_router
from app.routers.matching import router as matching_router
from app.routers.tasks import router as tasks_router
from app.routers.chats import router as chats_router
from app.routers.notifications import router as notifications_router
from app.routers.admin import router as admin_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler for startup and shutdown"""
    # Startup
    print("🚀 Starting ProVeloce Unified Backend...")
    
    # Connect to database
    await Database.connect()
    
    # Create uploads directory
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "profiles"), exist_ok=True)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "verifications"), exist_ok=True)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "attachments"), exist_ok=True)
    
    print(f"✅ Server ready at http://{settings.HOST}:{settings.PORT}")
    print(f"📚 Swagger UI: http://localhost:{settings.PORT}/docs")
    print(f"📖 ReDoc: http://localhost:{settings.PORT}/redoc")
    
    yield
    
    # Shutdown
    print("🛑 Shutting down...")
    await Database.disconnect()


# ================================================================
# CREATE THE SINGLE ROOT FASTAPI APPLICATION
# ================================================================
app = FastAPI(
    title=settings.APP_NAME,
    description="""
## ProVeloce Unified Backend API

This is the unified backend for the ProVeloce platform, combining all modules into a single API.

### Modules Included:
- **Authentication** - User/Expert registration, login, JWT token management
- **Users** - User profile management
- **Experts** - Expert profiles, skills, verification
- **Matching** - AI-powered expert matching using TF-IDF
- **Tasks** - Task creation and management
- **Chat** - Real-time messaging between users and experts
- **Notifications** - Push notifications and alerts
- **Admin** - Platform administration, analytics, disputes

### Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <access_token>
```

### Rate Limiting
API requests are rate-limited to prevent abuse.
    """,
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan
)


# ================================================================
# MIDDLEWARE CONFIGURATION
# ================================================================

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"]
)

# Request Logging (development only)
if settings.DEBUG or settings.ENVIRONMENT == "development":
    app.add_middleware(RequestLoggingMiddleware)

# Rate Limiting
app.add_middleware(
    RateLimitMiddleware,
    requests_limit=settings.RATE_LIMIT_REQUESTS,
    window_seconds=settings.RATE_LIMIT_PERIOD
)


# ================================================================
# STATIC FILES (for uploaded files)
# ================================================================
if os.path.exists(settings.UPLOAD_DIR):
    app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")


# ================================================================
# GLOBAL EXCEPTION HANDLER
# ================================================================
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Global exception handler for unhandled errors"""
    print(f"❌ Unhandled exception: {exc}")
    
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "message": "Internal server error",
            "detail": str(exc) if settings.DEBUG else None
        }
    )


# ================================================================
# ROOT ENDPOINTS
# ================================================================

@app.get("/", tags=["Root"])
async def root():
    """
    Root endpoint - API information
    """
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
        "environment": settings.ENVIRONMENT,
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


@app.get("/health", tags=["Health"])
async def health_check():
    """
    Health check endpoint
    
    Returns server status and database connectivity
    """
    db_status = "disconnected"
    
    if Database.connected:
        try:
            # Check database connection
            db = Database.get_db()
            await db.command("ping")
            db_status = "connected"
        except Exception as e:
            db_status = f"error: {str(e)}"
    
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
        "database": db_status,
        "timestamp": __import__("datetime").datetime.utcnow().isoformat()
    }


@app.get("/api/health", tags=["Health"])
async def api_health_check():
    """API health check endpoint (for backwards compatibility)"""
    return await health_check()


# ================================================================
# INCLUDE ALL ROUTERS
# ================================================================

# Authentication routes - /api/auth
app.include_router(auth_router, prefix="/api")

# User routes - /api/users
app.include_router(users_router, prefix="/api")

# Expert routes - /api/experts
app.include_router(experts_router, prefix="/api")

# AI Matching routes - /api/match
app.include_router(matching_router, prefix="/api")

# Task routes - /api/tasks
app.include_router(tasks_router, prefix="/api")

# Chat routes - /api/chats
app.include_router(chats_router, prefix="/api")

# Notification routes - /api/notifications
app.include_router(notifications_router, prefix="/api")

# Admin routes - /api/admin
app.include_router(admin_router, prefix="/api")


# ================================================================
# RUN SERVER
# ================================================================

if __name__ == "__main__":
    print(f"""
╔═══════════════════════════════════════════════════════════════════╗
║                  ProVeloce Unified Backend                        ║
╠═══════════════════════════════════════════════════════════════════╣
║  Version: {settings.APP_VERSION:<56} ║
║  Environment: {settings.ENVIRONMENT:<52} ║
║  Server: http://{settings.HOST}:{settings.PORT:<47} ║
║                                                                   ║
║  📚 Swagger UI: http://localhost:{settings.PORT}/docs{" " * 29}║
║  📖 ReDoc:      http://localhost:{settings.PORT}/redoc{" " * 28}║
╚═══════════════════════════════════════════════════════════════════╝
    """)
    
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG or settings.ENVIRONMENT == "development"
    )
