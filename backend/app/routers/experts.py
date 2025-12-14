"""
Experts Router
Handles expert profile and discovery operations
"""

from fastapi import APIRouter, HTTPException, status, Depends, UploadFile, File, Query
from typing import Optional, List
from datetime import datetime
from bson import ObjectId
import os
import uuid

from app.config.database import experts_collection
from app.config.settings import settings
from app.models.expert import ExpertUpdate, ExpertSkillsUpdate, ExpertResponse, ExpertPublicResponse
from app.middleware.auth import get_current_user, TokenData, require_expert, get_optional_user
from app.services.matching_service import match_experts

router = APIRouter(prefix="/experts", tags=["Experts"])


# ==================== PUBLIC ENDPOINTS ====================

@router.get("", response_model=dict)
async def get_all_experts(
    skill: Optional[str] = Query(None, description="Filter by skill"),
    available: Optional[bool] = Query(None, description="Filter by availability"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: Optional[TokenData] = Depends(get_optional_user)
):
    """
    Get all experts with optional filtering
    
    - **skill**: Filter by skill (optional)
    - **available**: Filter by availability (optional)
    """
    query = {}
    
    if skill:
        query["skills"] = {"$regex": skill, "$options": "i"}
    if available is not None:
        query["availability"] = available
    
    cursor = experts_collection().find(query).skip(skip).limit(limit)
    experts = await cursor.to_list(length=limit)
    
    # Format response
    for expert in experts:
        expert["_id"] = str(expert["_id"])
        expert.pop("password_hash", None)
    
    total = await experts_collection().count_documents(query)
    
    return {
        "success": True,
        "count": len(experts),
        "total": total,
        "experts": experts
    }


@router.get("/recommended", response_model=dict)
async def get_recommended_experts(
    task: str = Query(..., description="Task description for matching"),
    limit: int = Query(10, ge=1, le=50),
    current_user: Optional[TokenData] = Depends(get_optional_user)
):
    """
    Get recommended experts based on task description using AI matching
    
    - **task**: Task description to match against expert skills
    """
    # Get all available experts
    cursor = experts_collection().find({"availability": True})
    experts = await cursor.to_list(length=100)
    
    if not experts:
        return {
            "success": True,
            "task": task,
            "count": 0,
            "experts": []
        }
    
    # Format experts for matching
    experts_for_matching = []
    for expert in experts:
        experts_for_matching.append({
            "id": str(expert["_id"]),
            "name": expert.get("name", ""),
            "skills": expert.get("skills", []),
            "bio": expert.get("bio", ""),
            "experience": expert.get("experience", ""),
            "availability": expert.get("availability", True),
            "hourly_rate": expert.get("hourly_rate")
        })
    
    # Perform AI matching
    matched = match_experts(task, experts_for_matching)
    
    # Limit results
    matched = matched[:limit]
    
    return {
        "success": True,
        "task": task,
        "count": len(matched),
        "experts": matched
    }


@router.get("/{expert_id}", response_model=dict)
async def get_expert_by_id(
    expert_id: str,
    current_user: Optional[TokenData] = Depends(get_optional_user)
):
    """
    Get expert by ID
    """
    try:
        expert = await experts_collection().find_one({"_id": ObjectId(expert_id)})
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid expert ID"
        )
    
    if not expert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expert not found"
        )
    
    expert["_id"] = str(expert["_id"])
    expert.pop("password_hash", None)
    
    return {
        "success": True,
        "expert": expert
    }


# ==================== AUTHENTICATED EXPERT ENDPOINTS ====================

@router.get("/me", response_model=dict, tags=["Expert Profile"])
async def get_current_expert_profile(
    current_user: TokenData = Depends(require_expert)
):
    """
    Get current expert's profile
    
    Requires: Expert role
    """
    expert = await experts_collection().find_one({"_id": ObjectId(current_user.user_id)})
    
    if not expert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expert not found"
        )
    
    expert["_id"] = str(expert["_id"])
    expert.pop("password_hash", None)
    
    return {
        "success": True,
        "expert": expert
    }


@router.put("/me", response_model=dict, tags=["Expert Profile"])
async def update_current_expert_profile(
    update_data: ExpertUpdate,
    current_user: TokenData = Depends(require_expert)
):
    """
    Update current expert's profile
    
    Requires: Expert role
    """
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    
    if not update_dict:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields to update"
        )
    
    update_dict["updated_at"] = datetime.utcnow()
    
    result = await experts_collection().update_one(
        {"_id": ObjectId(current_user.user_id)},
        {"$set": update_dict}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expert not found"
        )
    
    expert = await experts_collection().find_one({"_id": ObjectId(current_user.user_id)})
    expert["_id"] = str(expert["_id"])
    expert.pop("password_hash", None)
    
    return {
        "success": True,
        "message": "Profile updated successfully",
        "expert": expert
    }


@router.put("/skills", response_model=dict, tags=["Expert Profile"])
async def update_expert_skills(
    skills_data: ExpertSkillsUpdate,
    current_user: TokenData = Depends(require_expert)
):
    """
    Update expert's skills
    
    Requires: Expert role
    """
    result = await experts_collection().update_one(
        {"_id": ObjectId(current_user.user_id)},
        {"$set": {
            "skills": skills_data.skills,
            "updated_at": datetime.utcnow()
        }}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expert not found"
        )
    
    expert = await experts_collection().find_one({"_id": ObjectId(current_user.user_id)})
    expert["_id"] = str(expert["_id"])
    expert.pop("password_hash", None)
    
    return {
        "success": True,
        "message": "Skills updated successfully",
        "expert": expert
    }


@router.post("/upload-verification", response_model=dict, tags=["Expert Profile"])
async def upload_verification_document(
    file: UploadFile = File(...),
    current_user: TokenData = Depends(require_expert)
):
    """
    Upload verification document for expert verification
    
    Requires: Expert role
    """
    # Validate file type
    allowed_extensions = ["pdf", "jpg", "jpeg", "png", "doc", "docx"]
    file_ext = file.filename.split(".")[-1].lower() if file.filename else ""
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type not allowed. Allowed: {', '.join(allowed_extensions)}"
        )
    
    # Create uploads directory
    upload_dir = os.path.join(settings.UPLOAD_DIR, "verifications")
    os.makedirs(upload_dir, exist_ok=True)
    
    # Generate unique filename
    filename = f"{current_user.user_id}_{uuid.uuid4().hex}.{file_ext}"
    file_path = os.path.join(upload_dir, filename)
    
    # Save file
    contents = await file.read()
    with open(file_path, "wb") as f:
        f.write(contents)
    
    # Update expert
    await experts_collection().update_one(
        {"_id": ObjectId(current_user.user_id)},
        {"$set": {
            "verification_document": f"/uploads/verifications/{filename}",
            "updated_at": datetime.utcnow()
        }}
    )
    
    return {
        "success": True,
        "message": "Verification document uploaded successfully",
        "document_url": f"/uploads/verifications/{filename}"
    }


@router.get("/profile", response_model=dict, tags=["Expert Profile"])
async def get_expert_profile(
    current_user: TokenData = Depends(require_expert)
):
    """
    Get expert profile (alias for /me)
    
    Requires: Expert role
    """
    return await get_current_expert_profile(current_user)


@router.put("/profile", response_model=dict, tags=["Expert Profile"])
async def update_expert_profile(
    update_data: ExpertUpdate,
    current_user: TokenData = Depends(require_expert)
):
    """
    Update expert profile (alias for PUT /me)
    
    Requires: Expert role
    """
    return await update_current_expert_profile(update_data, current_user)


# ==================== AVAILABILITY & RATE ENDPOINTS ====================

from pydantic import BaseModel, Field

class AvailabilityUpdate(BaseModel):
    available: bool = Field(..., description="Availability status")
    available_hours: Optional[str] = Field(None, description="Available hours (e.g., '9AM-5PM EST')")
    unavailable_until: Optional[datetime] = Field(None, description="Date/time until unavailable")

class RateUpdate(BaseModel):
    hourly_rate: float = Field(..., gt=0, description="Hourly rate in USD")
    currency: str = Field("USD", description="Currency code")
    minimum_hours: Optional[int] = Field(1, ge=1, description="Minimum hours per booking")


@router.put("/availability", response_model=dict, tags=["Expert Profile"])
async def update_availability(
    update_data: AvailabilityUpdate,
    current_user: TokenData = Depends(require_expert)
):
    """
    Update expert's availability status
    
    - **available**: True if accepting new work
    - **available_hours**: Working hours (optional)
    - **unavailable_until**: Date until available again (optional)
    
    Requires: Expert role
    """
    update_dict = {
        "availability": update_data.available,
        "updated_at": datetime.utcnow()
    }
    
    if update_data.available_hours:
        update_dict["available_hours"] = update_data.available_hours
    if update_data.unavailable_until:
        update_dict["unavailable_until"] = update_data.unavailable_until
    
    result = await experts_collection().update_one(
        {"_id": ObjectId(current_user.user_id)},
        {"$set": update_dict}
    )
    
    if result.modified_count == 0 and result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expert not found"
        )
    
    expert = await experts_collection().find_one({"_id": ObjectId(current_user.user_id)})
    expert["_id"] = str(expert["_id"])
    expert.pop("password_hash", None)
    
    return {
        "success": True,
        "message": f"Availability set to {'available' if update_data.available else 'unavailable'}",
        "expert": expert
    }


@router.put("/rate", response_model=dict, tags=["Expert Profile"])
async def update_hourly_rate(
    update_data: RateUpdate,
    current_user: TokenData = Depends(require_expert)
):
    """
    Update expert's hourly rate
    
    - **hourly_rate**: Rate per hour
    - **currency**: Currency code (default: USD)
    - **minimum_hours**: Minimum booking hours (default: 1)
    
    Requires: Expert role
    """
    result = await experts_collection().update_one(
        {"_id": ObjectId(current_user.user_id)},
        {"$set": {
            "hourly_rate": update_data.hourly_rate,
            "rate_currency": update_data.currency,
            "minimum_hours": update_data.minimum_hours,
            "updated_at": datetime.utcnow()
        }}
    )
    
    if result.modified_count == 0 and result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expert not found"
        )
    
    expert = await experts_collection().find_one({"_id": ObjectId(current_user.user_id)})
    expert["_id"] = str(expert["_id"])
    expert.pop("password_hash", None)
    
    return {
        "success": True,
        "message": f"Hourly rate updated to {update_data.hourly_rate} {update_data.currency}",
        "expert": expert
    }


@router.get("/status", response_model=dict, tags=["Expert Profile"])
async def get_expert_status(
    current_user: TokenData = Depends(require_expert)
):
    """
    Get expert's current status
    
    Returns availability, verification status, and profile completeness.
    
    Requires: Expert role
    """
    expert = await experts_collection().find_one({"_id": ObjectId(current_user.user_id)})
    
    if not expert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expert not found"
        )
    
    # Calculate profile completeness
    required_fields = ["name", "email", "skills", "bio", "hourly_rate"]
    completed = sum(1 for field in required_fields if expert.get(field))
    completeness = int((completed / len(required_fields)) * 100)
    
    return {
        "success": True,
        "status": {
            "availability": expert.get("availability", False),
            "is_active": expert.get("is_active", True),
            "verification_status": expert.get("verification_status", "pending"),
            "profile_completeness": completeness,
            "hourly_rate": expert.get("hourly_rate"),
            "skills_count": len(expert.get("skills", [])),
            "available_hours": expert.get("available_hours"),
            "unavailable_until": expert.get("unavailable_until")
        }
    }

