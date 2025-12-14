"""
User Models
Pydantic models for User operations
"""

from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime
from enum import Enum
from bson import ObjectId


class PyObjectId(str):
    """Custom ObjectId type for Pydantic"""
    
    @classmethod
    def __get_validators__(cls):
        yield cls.validate
    
    @classmethod
    def validate(cls, v, handler=None):
        if isinstance(v, ObjectId):
            return str(v)
        if isinstance(v, str):
            try:
                ObjectId(v)
                return v
            except Exception:
                raise ValueError("Invalid ObjectId")
        raise ValueError("Invalid ObjectId")


class UserRole(str, Enum):
    USER = "user"
    EXPERT = "expert"
    ADMIN = "admin"


class UserBase(BaseModel):
    """Base User model"""
    email: EmailStr
    name: str = Field(..., min_length=2, max_length=50)
    role: UserRole = UserRole.USER
    
    class Config:
        populate_by_name = True


class UserCreate(BaseModel):
    """User creation model"""
    email: EmailStr
    name: str = Field(..., min_length=2, max_length=50)
    password: str = Field(..., min_length=8)
    role: UserRole = UserRole.USER


class UserLogin(BaseModel):
    """User login model"""
    email: EmailStr
    password: str
    user_type: Optional[str] = None


class UserUpdate(BaseModel):
    """User update model"""
    name: Optional[str] = Field(None, min_length=2, max_length=50)
    email: Optional[EmailStr] = None
    profile_image: Optional[str] = None


class UserInDB(UserBase):
    """User model as stored in database"""
    id: str = Field(default=None, alias="_id")
    password_hash: str
    profile_image: Optional[str] = None
    is_active: bool = True
    is_verified: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    last_login: Optional[datetime] = None
    
    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}


class UserResponse(BaseModel):
    """User response model (public)"""
    id: str = Field(..., alias="_id")
    email: EmailStr
    name: str
    role: UserRole
    profile_image: Optional[str] = None
    is_active: bool = True
    is_verified: bool = False
    created_at: datetime
    
    class Config:
        populate_by_name = True
        from_attributes = True


class TokenPayload(BaseModel):
    """JWT token payload"""
    sub: str  # user id
    email: str
    role: str
    exp: datetime


class TokenResponse(BaseModel):
    """Token response model"""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse


class RefreshTokenRequest(BaseModel):
    """Refresh token request"""
    refresh_token: str
