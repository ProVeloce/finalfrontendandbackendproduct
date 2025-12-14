"""
Expert Models
Pydantic models for Expert operations
"""

from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime
from enum import Enum


class VerificationStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    SUSPENDED = "suspended"


class ExpertBase(BaseModel):
    """Base Expert model"""
    email: EmailStr
    name: str = Field(..., min_length=2, max_length=50)
    skills: List[str] = Field(default=[], max_length=20)
    bio: Optional[str] = None
    experience: Optional[str] = None
    hourly_rate: Optional[float] = None
    availability: bool = True


class ExpertCreate(BaseModel):
    """Expert creation model"""
    email: EmailStr
    name: str = Field(..., min_length=2, max_length=50)
    password: str = Field(..., min_length=8)
    skills: List[str] = Field(default=[], max_length=20)
    bio: Optional[str] = None
    experience: Optional[str] = None


class ExpertUpdate(BaseModel):
    """Expert update model"""
    name: Optional[str] = Field(None, min_length=2, max_length=50)
    skills: Optional[List[str]] = Field(None, max_length=20)
    bio: Optional[str] = None
    experience: Optional[str] = None
    hourly_rate: Optional[float] = None
    availability: Optional[bool] = None
    profile_image: Optional[str] = None


class ExpertSkillsUpdate(BaseModel):
    """Expert skills update model"""
    skills: List[str] = Field(..., min_length=1, max_length=20)


class ExpertInDB(ExpertBase):
    """Expert model as stored in database"""
    id: str = Field(default=None, alias="_id")
    password_hash: str
    profile_image: Optional[str] = None
    verification_document: Optional[str] = None
    verification_status: VerificationStatus = VerificationStatus.PENDING
    verification_reason: Optional[str] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    last_login: Optional[datetime] = None
    
    class Config:
        populate_by_name = True


class ExpertResponse(BaseModel):
    """Expert response model (public)"""
    id: str = Field(..., alias="_id")
    email: EmailStr
    name: str
    skills: List[str] = []
    bio: Optional[str] = None
    experience: Optional[str] = None
    hourly_rate: Optional[float] = None
    availability: bool = True
    profile_image: Optional[str] = None
    verification_status: VerificationStatus = VerificationStatus.PENDING
    is_active: bool = True
    created_at: datetime
    
    class Config:
        populate_by_name = True
        from_attributes = True


class ExpertPublicResponse(BaseModel):
    """Expert public response (for matching/discovery)"""
    id: str = Field(..., alias="_id")
    name: str
    skills: List[str] = []
    bio: Optional[str] = None
    experience: Optional[str] = None
    availability: bool = True
    
    class Config:
        populate_by_name = True
        from_attributes = True


class ExpertVerification(BaseModel):
    """Expert verification request"""
    status: VerificationStatus
    reason: Optional[str] = None
