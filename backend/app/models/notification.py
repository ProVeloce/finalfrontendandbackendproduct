"""
Notification Models
Pydantic models for Notification operations
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class NotificationType(str, Enum):
    TASK = "task"
    MESSAGE = "message"
    EXPERT = "expert"
    PAYMENT = "payment"
    SYSTEM = "system"
    ANNOUNCEMENT = "announcement"
    DISPUTE = "dispute"


class NotificationCreate(BaseModel):
    """Notification creation model"""
    recipient: str
    type: NotificationType
    title: str = Field(..., min_length=1)
    message: str = Field(..., min_length=1)
    redirect_url: Optional[str] = None


class MassNotificationCreate(BaseModel):
    """Mass notification creation model"""
    recipient_ids: list[str] = Field(..., min_length=1)
    title: str = Field(..., min_length=1)
    message: str = Field(..., min_length=1)
    type: NotificationType = NotificationType.ANNOUNCEMENT
    redirect_url: Optional[str] = None


class NotificationInDB(BaseModel):
    """Notification model as stored in database"""
    id: str = Field(default=None, alias="_id")
    recipient: str
    sender: Optional[str] = None
    type: NotificationType
    title: str
    message: str
    redirect_url: Optional[str] = None
    is_read: bool = False
    is_archived: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    read_at: Optional[datetime] = None
    
    class Config:
        populate_by_name = True


class NotificationResponse(BaseModel):
    """Notification response model"""
    id: str = Field(..., alias="_id")
    recipient: str
    sender: Optional[str] = None
    type: NotificationType
    title: str
    message: str
    redirect_url: Optional[str] = None
    is_read: bool
    is_archived: bool
    created_at: datetime
    read_at: Optional[datetime] = None
    
    class Config:
        populate_by_name = True
        from_attributes = True
