"""
Task Models
Pydantic models for Task operations
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class TaskStatus(str, Enum):
    DRAFT = "draft"
    OPEN = "open"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    DISPUTED = "disputed"


class TaskBudget(BaseModel):
    """Task budget model"""
    amount: float = Field(..., ge=0)
    currency: str = "USD"


class TaskCreate(BaseModel):
    """Task creation model"""
    title: str = Field(..., min_length=1)
    description: str = Field(..., min_length=1)
    category: str = Field(..., min_length=1)
    budget: TaskBudget
    deadline: datetime


class TaskUpdate(BaseModel):
    """Task update model"""
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    budget: Optional[TaskBudget] = None
    deadline: Optional[datetime] = None
    status: Optional[TaskStatus] = None


class TaskInDB(BaseModel):
    """Task model as stored in database"""
    id: str = Field(default=None, alias="_id")
    user_id: str
    expert_id: Optional[str] = None
    title: str
    description: str
    category: str
    budget: TaskBudget
    deadline: datetime
    status: TaskStatus = TaskStatus.OPEN
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True


class TaskResponse(BaseModel):
    """Task response model"""
    id: str = Field(..., alias="_id")
    user_id: str
    expert_id: Optional[str] = None
    title: str
    description: str
    category: str
    budget: TaskBudget
    deadline: datetime
    status: TaskStatus
    created_at: datetime
    updated_at: datetime
    
    class Config:
        populate_by_name = True
        from_attributes = True
