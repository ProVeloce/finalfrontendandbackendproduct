"""
Google OAuth Service
Handles Google Sign-In authentication flow
"""

from datetime import datetime
from typing import Optional, Dict, Any
import httpx
from urllib.parse import urlencode

from app.config.settings import settings
from app.config.database import users_collection, experts_collection


class GoogleAuthService:
    """Service for handling Google OAuth authentication"""
    
    GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
    GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
    GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo"
    
    @staticmethod
    def get_auth_url(user_type: str = "user") -> str:
        """Generate Google OAuth URL for user authentication"""
        if not settings.GOOGLE_CLIENT_ID:
            raise ValueError("GOOGLE_CLIENT_ID not configured")
        
        params = {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "redirect_uri": settings.GOOGLE_REDIRECT_URI,
            "response_type": "code",
            "scope": "email profile openid",
            "access_type": "offline",
            "prompt": "consent",
            "state": user_type  # Pass user_type in state parameter
        }
        
        return f"{GoogleAuthService.GOOGLE_AUTH_URL}?{urlencode(params)}"
    
    @staticmethod
    async def exchange_code_for_tokens(code: str) -> Dict[str, Any]:
        """Exchange authorization code for access and refresh tokens"""
        if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
            raise ValueError("Google OAuth credentials not configured")
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                GoogleAuthService.GOOGLE_TOKEN_URL,
                data={
                    "client_id": settings.GOOGLE_CLIENT_ID,
                    "client_secret": settings.GOOGLE_CLIENT_SECRET,
                    "code": code,
                    "grant_type": "authorization_code",
                    "redirect_uri": settings.GOOGLE_REDIRECT_URI
                }
            )
            
            if response.status_code != 200:
                raise ValueError(f"Failed to exchange code: {response.text}")
            
            return response.json()
    
    @staticmethod
    async def get_user_info(access_token: str) -> Dict[str, Any]:
        """Get user information from Google"""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                GoogleAuthService.GOOGLE_USERINFO_URL,
                headers={"Authorization": f"Bearer {access_token}"}
            )
            
            if response.status_code != 200:
                raise ValueError(f"Failed to get user info: {response.text}")
            
            return response.json()
    
    @staticmethod
    async def find_or_create_user(google_user: Dict[str, Any], user_type: str = "user") -> Dict[str, Any]:
        """Find existing user by Google ID/email or create new one"""
        email = google_user.get("email", "").lower()
        google_id = google_user.get("id")
        
        if user_type == "expert":
            # Check experts collection
            existing = await experts_collection().find_one({
                "$or": [
                    {"google_id": google_id},
                    {"email": email}
                ]
            })
            
            if existing:
                # Update Google ID if not set
                if not existing.get("google_id"):
                    await experts_collection().update_one(
                        {"_id": existing["_id"]},
                        {"$set": {"google_id": google_id, "updated_at": datetime.utcnow()}}
                    )
                    existing["google_id"] = google_id
                return existing
            
            # Create new expert
            expert_doc = {
                "email": email,
                "name": google_user.get("name", email.split("@")[0]),
                "google_id": google_id,
                "profile_image": google_user.get("picture"),
                "password_hash": None,  # No password for OAuth users
                "skills": [],
                "bio": None,
                "experience": None,
                "hourly_rate": None,
                "availability": True,
                "verification_document": None,
                "verification_status": "pending",
                "is_active": True,
                "is_verified": True,  # Email verified by Google
                "created_at": datetime.utcnow(),
                "updated_at": datetime.utcnow(),
                "last_login": datetime.utcnow(),
                "auth_provider": "google"
            }
            
            result = await experts_collection().insert_one(expert_doc)
            expert_doc["_id"] = result.inserted_id
            return expert_doc
        
        else:
            # Check users collection
            existing = await users_collection().find_one({
                "$or": [
                    {"google_id": google_id},
                    {"email": email}
                ]
            })
            
            if existing:
                # Update Google ID if not set
                if not existing.get("google_id"):
                    await users_collection().update_one(
                        {"_id": existing["_id"]},
                        {"$set": {"google_id": google_id, "updated_at": datetime.utcnow()}}
                    )
                    existing["google_id"] = google_id
                return existing
            
            # Create new user
            user_doc = {
                "email": email,
                "name": google_user.get("name", email.split("@")[0]),
                "google_id": google_id,
                "profile_image": google_user.get("picture"),
                "password_hash": None,  # No password for OAuth users
                "role": "user",
                "is_active": True,
                "is_verified": True,  # Email verified by Google
                "created_at": datetime.utcnow(),
                "updated_at": datetime.utcnow(),
                "last_login": datetime.utcnow(),
                "auth_provider": "google"
            }
            
            result = await users_collection().insert_one(user_doc)
            user_doc["_id"] = result.inserted_id
            return user_doc


google_auth_service = GoogleAuthService()
