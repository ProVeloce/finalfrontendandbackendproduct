"""
Users Router
Handles user profile operations
"""

from fastapi import APIRouter, HTTPException, status, Depends, UploadFile, File
from typing import Optional
from datetime import datetime
from bson import ObjectId
import os
import uuid

from app.config.database import users_collection
from app.config.settings import settings
from app.models.user import UserUpdate, UserResponse
from app.middleware.auth import get_current_user, TokenData, require_user

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=dict)
async def get_current_user_profile(
    current_user: TokenData = Depends(require_user)
):
    """
    Get current user's profile
    
    Requires: User role
    """
    user = await users_collection().find_one({"_id": ObjectId(current_user.user_id)})
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    user["_id"] = str(user["_id"])
    
    return {
        "success": True,
        "user": user
    }


@router.put("/me", response_model=dict)
async def update_current_user_profile(
    update_data: UserUpdate,
    current_user: TokenData = Depends(require_user)
):
    """
    Update current user's profile
    
    Requires: User role
    """
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    
    if not update_dict:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields to update"
        )
    
    update_dict["updated_at"] = datetime.utcnow()
    
    result = await users_collection().update_one(
        {"_id": ObjectId(current_user.user_id)},
        {"$set": update_dict}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Get updated user
    user = await users_collection().find_one({"_id": ObjectId(current_user.user_id)})
    user["_id"] = str(user["_id"])
    
    return {
        "success": True,
        "message": "Profile updated successfully",
        "user": user
    }


@router.get("/profile", response_model=dict)
async def get_user_profile(
    current_user: TokenData = Depends(get_current_user)
):
    """
    Get user profile (for any authenticated user)
    """
    user = await users_collection().find_one({"_id": ObjectId(current_user.user_id)})
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    user["_id"] = str(user["_id"])
    
    return {
        "success": True,
        "user": user
    }


@router.put("/profile", response_model=dict)
async def update_user_profile(
    update_data: UserUpdate,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Update user profile (for any authenticated user)
    """
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    
    if not update_dict:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields to update"
        )
    
    update_dict["updated_at"] = datetime.utcnow()
    
    result = await users_collection().update_one(
        {"_id": ObjectId(current_user.user_id)},
        {"$set": update_dict}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    user = await users_collection().find_one({"_id": ObjectId(current_user.user_id)})
    user["_id"] = str(user["_id"])
    
    return {
        "success": True,
        "message": "Profile updated successfully",
        "user": user
    }


@router.get("/{user_id}", response_model=dict)
async def get_user_by_id(
    user_id: str,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Get user by ID
    
    - Users can only view their own profile
    - Admins can view any user
    """
    # Check if user can view this profile
    if current_user.user_id != user_id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view this profile"
        )
    
    try:
        user = await users_collection().find_one({"_id": ObjectId(user_id)})
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID"
        )
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    user["_id"] = str(user["_id"])
    
    # Remove sensitive fields for non-admin users
    if current_user.role != "admin":
        user.pop("password_hash", None)
    
    return {
        "success": True,
        "user": user
    }


@router.post("/upload-profile-image", response_model=dict)
async def upload_profile_image(
    file: UploadFile = File(...),
    current_user: TokenData = Depends(get_current_user)
):
    """
    Upload profile image
    """
    # Validate file type
    allowed_extensions = ["jpg", "jpeg", "png", "gif"]
    file_ext = file.filename.split(".")[-1].lower() if file.filename else ""
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type not allowed. Allowed: {', '.join(allowed_extensions)}"
        )
    
    # Create uploads directory if it doesn't exist
    upload_dir = os.path.join(settings.UPLOAD_DIR, "profiles")
    os.makedirs(upload_dir, exist_ok=True)
    
    # Generate unique filename
    filename = f"{current_user.user_id}_{uuid.uuid4().hex}.{file_ext}"
    file_path = os.path.join(upload_dir, filename)
    
    # Save file
    contents = await file.read()
    with open(file_path, "wb") as f:
        f.write(contents)
    
    # Update user profile
    await users_collection().update_one(
        {"_id": ObjectId(current_user.user_id)},
        {"$set": {
            "profile_image": f"/uploads/profiles/{filename}",
            "updated_at": datetime.utcnow()
        }}
    )
    
    return {
        "success": True,
        "message": "Profile image uploaded successfully",
        "profile_image": f"/uploads/profiles/{filename}"
    }


# ================================================================
# ACCOUNT MANAGEMENT ENDPOINTS
# ================================================================

from pydantic import BaseModel, Field

class ChangePasswordRequest(BaseModel):
    current_password: str = Field(..., min_length=6)
    new_password: str = Field(..., min_length=8)

class DeactivateAccountRequest(BaseModel):
    password: str = Field(..., description="Current password for verification")
    reason: Optional[str] = Field(None, description="Optional reason for deactivation")


@router.post("/change-password", response_model=dict)
async def change_password(
    request: ChangePasswordRequest,
    current_user: TokenData = Depends(require_user)
):
    """
    Change user's password
    
    - **current_password**: Current password for verification
    - **new_password**: New password (min 8 characters)
    """
    from app.services.auth_service import auth_service
    
    user = await users_collection().find_one({"_id": ObjectId(current_user.user_id)})
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Verify current password
    if not auth_service.verify_password(request.current_password, user.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Current password is incorrect"
        )
    
    # Hash and save new password
    new_hash = auth_service.hash_password(request.new_password)
    
    await users_collection().update_one(
        {"_id": ObjectId(current_user.user_id)},
        {"$set": {
            "password_hash": new_hash,
            "updated_at": datetime.utcnow()
        }}
    )
    
    return {
        "success": True,
        "message": "Password changed successfully"
    }


@router.post("/deactivate", response_model=dict)
async def deactivate_account(
    request: DeactivateAccountRequest,
    current_user: TokenData = Depends(require_user)
):
    """
    Deactivate user's account
    
    Account can be reactivated by admin.
    - **password**: Current password for verification
    - **reason**: Optional reason for deactivation
    """
    from app.services.auth_service import auth_service
    
    user = await users_collection().find_one({"_id": ObjectId(current_user.user_id)})
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Verify password
    if not auth_service.verify_password(request.password, user.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Password is incorrect"
        )
    
    # Deactivate account
    await users_collection().update_one(
        {"_id": ObjectId(current_user.user_id)},
        {"$set": {
            "is_active": False,
            "deactivated_at": datetime.utcnow(),
            "deactivation_reason": request.reason,
            "updated_at": datetime.utcnow()
        }}
    )
    
    return {
        "success": True,
        "message": "Account deactivated successfully. Contact support to reactivate."
    }


@router.delete("/me", response_model=dict)
async def delete_account(
    current_user: TokenData = Depends(require_user)
):
    """
    Permanently delete user's account
    
    WARNING: This action is irreversible. All user data will be permanently deleted.
    """
    from app.config.database import tasks_collection, chats_collection, notifications_collection
    
    user_id = ObjectId(current_user.user_id)
    
    # Delete user's tasks
    await tasks_collection().delete_many({"user_id": str(user_id)})
    
    # Remove user from chats (but keep chat history)
    await chats_collection().update_many(
        {"participants": str(user_id)},
        {"$pull": {"participants": str(user_id)}}
    )
    
    # Delete user's notifications
    await notifications_collection().delete_many({"recipient": str(user_id)})
    
    # Delete user account
    result = await users_collection().delete_one({"_id": user_id})
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return {
        "success": True,
        "message": "Account permanently deleted"
    }

