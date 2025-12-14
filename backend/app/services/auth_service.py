"""
Authentication Service
JWT token generation, verification, and password hashing
"""

from datetime import datetime, timedelta
from typing import Optional, Tuple
from jose import JWTError, jwt
from passlib.context import CryptContext
from passlib.hash import pbkdf2_sha256
from bson import ObjectId
import secrets
import hashlib

from app.config.settings import settings
from app.config.database import users_collection, experts_collection, refresh_tokens_collection
from app.models.user import UserCreate, UserInDB, UserResponse, TokenResponse, UserRole

# Password hashing context - use pbkdf2_sha256 which doesn't have length limits
pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")


class AuthService:
    """Authentication service for handling users and tokens"""
    
    @staticmethod
    def hash_password(password: str) -> str:
        """Hash a password using pbkdf2_sha256"""
        return pwd_context.hash(password)
    
    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        """Verify a password against its hash"""
        try:
            return pwd_context.verify(plain_password, hashed_password)
        except Exception:
            return False
    
    @staticmethod
    def create_access_token(
        user_id: str,
        email: str,
        role: str,
        expires_delta: Optional[timedelta] = None
    ) -> str:
        """Create a JWT access token"""
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        
        to_encode = {
            "sub": user_id,
            "email": email,
            "role": role,
            "exp": expire,
            "iat": datetime.utcnow(),
            "type": "access"
        }
        
        encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)
        return encoded_jwt
    
    @staticmethod
    def create_refresh_token() -> str:
        """Create a secure refresh token"""
        return secrets.token_urlsafe(64)
    
    @staticmethod
    def decode_token(token: str) -> dict:
        """Decode and verify a JWT token"""
        try:
            payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
            return payload
        except JWTError as e:
            raise ValueError(f"Invalid token: {str(e)}")
    
    @staticmethod
    async def store_refresh_token(user_id: str, refresh_token: str, user_type: str = "user") -> None:
        """Store refresh token in database"""
        expire_at = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        
        await refresh_tokens_collection().insert_one({
            "user_id": user_id,
            "token": refresh_token,
            "user_type": user_type,
            "created_at": datetime.utcnow(),
            "expires_at": expire_at,
            "is_revoked": False
        })
    
    @staticmethod
    async def verify_refresh_token(refresh_token: str) -> Optional[dict]:
        """Verify refresh token and return user info"""
        token_doc = await refresh_tokens_collection().find_one({
            "token": refresh_token,
            "is_revoked": False,
            "expires_at": {"$gt": datetime.utcnow()}
        })
        
        if not token_doc:
            return None
        
        return {
            "user_id": token_doc["user_id"],
            "user_type": token_doc.get("user_type", "user")
        }
    
    @staticmethod
    async def revoke_refresh_token(refresh_token: str) -> bool:
        """Revoke a refresh token"""
        result = await refresh_tokens_collection().update_one(
            {"token": refresh_token},
            {"$set": {"is_revoked": True}}
        )
        return result.modified_count > 0
    
    @staticmethod
    async def get_user_by_email(email: str) -> Optional[dict]:
        """Get user by email"""
        user = await users_collection().find_one({"email": email.lower()})
        return user
    
    @staticmethod
    async def get_expert_by_email(email: str) -> Optional[dict]:
        """Get expert by email"""
        expert = await experts_collection().find_one({"email": email.lower()})
        return expert
    
    @staticmethod
    async def get_user_by_id(user_id: str) -> Optional[dict]:
        """Get user by ID"""
        try:
            user = await users_collection().find_one({"_id": ObjectId(user_id)})
            return user
        except Exception:
            return None
    
    @staticmethod
    async def get_expert_by_id(expert_id: str) -> Optional[dict]:
        """Get expert by ID"""
        try:
            expert = await experts_collection().find_one({"_id": ObjectId(expert_id)})
            return expert
        except Exception:
            return None
    
    @staticmethod
    async def create_user(user_data: UserCreate) -> dict:
        """Create a new user"""
        password_hash = AuthService.hash_password(user_data.password)
        
        user_doc = {
            "email": user_data.email.lower(),
            "name": user_data.name,
            "password_hash": password_hash,
            "role": user_data.role.value,
            "profile_image": None,
            "is_active": True,
            "is_verified": False,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "last_login": None
        }
        
        result = await users_collection().insert_one(user_doc)
        user_doc["_id"] = result.inserted_id
        
        return user_doc
    
    @staticmethod
    async def create_expert(expert_data: dict) -> dict:
        """Create a new expert"""
        password_hash = AuthService.hash_password(expert_data["password"])
        
        expert_doc = {
            "email": expert_data["email"].lower(),
            "name": expert_data["name"],
            "password_hash": password_hash,
            "skills": expert_data.get("skills", []),
            "bio": expert_data.get("bio"),
            "experience": expert_data.get("experience"),
            "hourly_rate": None,
            "availability": True,
            "profile_image": None,
            "verification_document": None,
            "verification_status": "pending",
            "verification_reason": None,
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "last_login": None
        }
        
        result = await experts_collection().insert_one(expert_doc)
        expert_doc["_id"] = result.inserted_id
        
        return expert_doc
    
    @staticmethod
    async def update_last_login(user_id: str, collection: str = "users") -> None:
        """Update user's last login time"""
        coll = users_collection() if collection == "users" else experts_collection()
        await coll.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"last_login": datetime.utcnow()}}
        )
    
    @staticmethod
    def generate_token_response(user: dict, is_expert: bool = False) -> TokenResponse:
        """Generate complete token response"""
        user_id = str(user["_id"])
        role = "expert" if is_expert else user.get("role", "user")
        
        access_token = AuthService.create_access_token(
            user_id=user_id,
            email=user["email"],
            role=role
        )
        
        refresh_token = AuthService.create_refresh_token()
        
        user_response = UserResponse(
            _id=user_id,
            email=user["email"],
            name=user["name"],
            role=UserRole(role),
            profile_image=user.get("profile_image"),
            is_active=user.get("is_active", True),
            is_verified=user.get("is_verified", False),
            created_at=user.get("created_at", datetime.utcnow())
        )
        
        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            "user": user_response
        }


auth_service = AuthService()
