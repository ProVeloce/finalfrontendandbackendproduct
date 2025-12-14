"""
Matching Models
Pydantic models for AI Expert Matching
"""

from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional


class ExpertData(BaseModel):
    """Expert data for matching"""
    id: int
    name: str
    skills: List[str]
    experience: str = ""
    availability: bool = True
    bio: Optional[str] = None


class MatchRequest(BaseModel):
    """Request model for expert matching"""
    task_description: str = Field(..., description="Task description to match against", min_length=1)
    experts: List[Dict[str, Any]] = Field(..., description="List of experts to match", min_length=1)


class MatchResult(BaseModel):
    """Single match result"""
    expert: Dict[str, Any]
    score: float = Field(..., ge=0.0, le=1.0, description="Similarity score (0-1)")


class MatchResponse(BaseModel):
    """Response model for expert matching"""
    success: bool = True
    task_description: str
    count: int
    matches: List[MatchResult]


class RecommendedExpertsRequest(BaseModel):
    """Request for recommended experts"""
    task: str = Field(..., description="Task description", min_length=1)


class ExpertsFilter(BaseModel):
    """Filter for experts listing"""
    skill: Optional[str] = None
    available: Optional[bool] = None
