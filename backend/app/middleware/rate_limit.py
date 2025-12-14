"""
Rate Limiting Middleware
Simple in-memory rate limiting for API endpoints
"""

from fastapi import Request, HTTPException, status
from starlette.middleware.base import BaseHTTPMiddleware
from collections import defaultdict
from datetime import datetime, timedelta
import asyncio

from app.config.settings import settings


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Simple in-memory rate limiting middleware"""
    
    def __init__(self, app, requests_limit: int = 100, window_seconds: int = 60):
        super().__init__(app)
        self.requests_limit = requests_limit
        self.window_seconds = window_seconds
        self.request_counts = defaultdict(list)
        self._lock = asyncio.Lock()
    
    async def dispatch(self, request: Request, call_next):
        # Get client IP
        client_ip = request.client.host if request.client else "unknown"
        
        # Skip rate limiting for health check
        if request.url.path in ["/health", "/", "/docs", "/redoc", "/openapi.json"]:
            return await call_next(request)
        
        now = datetime.utcnow()
        
        async with self._lock:
            # Clean old requests
            cutoff = now - timedelta(seconds=self.window_seconds)
            self.request_counts[client_ip] = [
                req_time for req_time in self.request_counts[client_ip]
                if req_time > cutoff
            ]
            
            # Check rate limit
            if len(self.request_counts[client_ip]) >= self.requests_limit:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Too many requests. Please try again later."
                )
            
            # Add current request
            self.request_counts[client_ip].append(now)
        
        response = await call_next(request)
        return response


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """Middleware for logging requests"""
    
    async def dispatch(self, request: Request, call_next):
        start_time = datetime.utcnow()
        
        # Log request
        client_ip = request.client.host if request.client else "unknown"
        print(f"[{start_time.isoformat()}] {request.method} {request.url.path} - IP: {client_ip}")
        
        # Process request
        response = await call_next(request)
        
        # Log response time
        end_time = datetime.utcnow()
        duration = (end_time - start_time).total_seconds() * 1000
        print(f"[{end_time.isoformat()}] {request.method} {request.url.path} - {response.status_code} - {duration:.2f}ms")
        
        return response
