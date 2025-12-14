"""
Admin Models
Pydantic models for Admin operations
"""

from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime
from enum import Enum


class DisputeStatus(str, Enum):
    OPEN = "open"
    IN_REVIEW = "in_review"
    RESOLVED = "resolved"
    CLOSED = "closed"


class DisputeResolution(str, Enum):
    USER_WINS = "user-wins"
    EXPERT_WINS = "expert-wins"
    PARTIAL_REFUND = "partial-refund"
    FULL_REFUND = "full-refund"
    NO_ACTION = "no-action"
    OTHER = "other"


class AdminUserUpdate(BaseModel):
    """Admin user update model"""
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[EmailStr] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None


class DisputeInDB(BaseModel):
    """Dispute model as stored in database"""
    id: str = Field(default=None, alias="_id")
    task_id: str
    user_id: str
    expert_id: str
    reason: str
    description: str
    status: DisputeStatus = DisputeStatus.OPEN
    assigned_admin: Optional[str] = None
    resolution: Optional[DisputeResolution] = None
    resolution_details: Optional[str] = None
    refund_amount: Optional[float] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    resolved_at: Optional[datetime] = None
    
    class Config:
        populate_by_name = True


class DisputeResponse(BaseModel):
    """Dispute response model"""
    id: str = Field(..., alias="_id")
    task_id: str
    user_id: str
    expert_id: str
    reason: str
    description: str
    status: DisputeStatus
    assigned_admin: Optional[str] = None
    resolution: Optional[DisputeResolution] = None
    resolution_details: Optional[str] = None
    refund_amount: Optional[float] = None
    created_at: datetime
    updated_at: datetime
    resolved_at: Optional[datetime] = None
    
    class Config:
        populate_by_name = True
        from_attributes = True


class DisputeResolve(BaseModel):
    """Dispute resolution model"""
    resolution: DisputeResolution
    resolution_details: str = Field(..., min_length=1)
    refund_amount: Optional[float] = Field(None, ge=0)


class DisputeAssign(BaseModel):
    """Dispute assignment model"""
    admin_id: str = Field(..., min_length=1)


class AuditLogInDB(BaseModel):
    """Audit log model as stored in database"""
    id: str = Field(default=None, alias="_id")
    user_id: str
    action: str
    resource: str
    resource_id: Optional[str] = None
    details: Optional[dict] = None
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True


class AuditLogResponse(BaseModel):
    """Audit log response model"""
    id: str = Field(..., alias="_id")
    user_id: str
    action: str
    resource: str
    resource_id: Optional[str] = None
    details: Optional[dict] = None
    ip_address: Optional[str] = None
    created_at: datetime
    
    class Config:
        populate_by_name = True
        from_attributes = True


class AnalyticsResponse(BaseModel):
    """Analytics response model"""
    total_users: int
    total_experts: int
    total_tasks: int
    active_tasks: int
    completed_tasks: int
    total_revenue: float
    active_disputes: int
    user_growth: List[dict] = []
    task_stats: List[dict] = []
