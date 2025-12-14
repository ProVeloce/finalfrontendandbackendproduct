"""
Chat Models
Pydantic models for Chat and Message operations
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class ChatType(str, Enum):
    USER_EXPERT = "user-expert"
    EXPERT_ADMIN = "expert-admin"
    USER_ADMIN = "user-admin"
    EXPERT_EXPERT = "expert-expert"
    USER_USER = "user-user"


class MessageType(str, Enum):
    TEXT = "text"
    IMAGE = "image"
    FILE = "file"
    SYSTEM = "system"


class ReadStatus(BaseModel):
    """Message read status"""
    user: str
    read_at: datetime


class ChatCreate(BaseModel):
    """Chat creation model"""
    participant_id: Optional[str] = None
    task_id: Optional[str] = None
    dispute_id: Optional[str] = None
    chat_type: ChatType = ChatType.USER_EXPERT
    title: Optional[str] = None


class ChatInDB(BaseModel):
    """Chat model as stored in database"""
    id: str = Field(default=None, alias="_id")
    participants: List[str]
    chat_type: ChatType
    title: Optional[str] = None
    task_id: Optional[str] = None
    dispute_id: Optional[str] = None
    last_message: Optional[str] = None
    last_message_at: Optional[datetime] = None
    is_active: bool = True
    is_archived: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True


class ChatResponse(BaseModel):
    """Chat response model"""
    id: str = Field(..., alias="_id")
    participants: List[str]
    chat_type: ChatType
    title: Optional[str] = None
    task_id: Optional[str] = None
    dispute_id: Optional[str] = None
    last_message: Optional[str] = None
    last_message_at: Optional[datetime] = None
    is_active: bool
    is_archived: bool
    created_at: datetime
    
    class Config:
        populate_by_name = True
        from_attributes = True


class MessageCreate(BaseModel):
    """Message creation model"""
    content: str = Field(..., min_length=1)
    message_type: MessageType = MessageType.TEXT
    attachments: Optional[List[str]] = None


class MessageUpdate(BaseModel):
    """Message update model"""
    content: str = Field(..., min_length=1)


class MessageInDB(BaseModel):
    """Message model as stored in database"""
    id: str = Field(default=None, alias="_id")
    chat_id: str
    sender: str
    content: str
    message_type: MessageType = MessageType.TEXT
    attachments: List[str] = []
    read_by: List[ReadStatus] = []
    is_edited: bool = False
    is_deleted: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True


class MessageResponse(BaseModel):
    """Message response model"""
    id: str = Field(..., alias="_id")
    chat_id: str
    sender: str
    content: str
    message_type: MessageType
    attachments: List[str] = []
    read_by: List[ReadStatus] = []
    is_edited: bool
    is_deleted: bool
    created_at: datetime
    
    class Config:
        populate_by_name = True
        from_attributes = True
