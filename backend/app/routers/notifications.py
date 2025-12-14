"""
Notifications Router
Handles notification operations
"""

from fastapi import APIRouter, HTTPException, status, Depends, Query
from typing import Optional
from datetime import datetime
from bson import ObjectId

from app.config.database import notifications_collection
from app.models.notification import NotificationCreate, MassNotificationCreate, NotificationType
from app.services.notification_service import notification_service
from app.middleware.auth import get_current_user, TokenData, require_admin

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("", response_model=dict)
async def get_notifications(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    include_archived: bool = Query(False),
    current_user: TokenData = Depends(get_current_user)
):
    """
    Get notifications for current user
    """
    notifications = await notification_service.get_user_notifications(
        user_id=current_user.user_id,
        skip=skip,
        limit=limit,
        include_archived=include_archived
    )
    
    for notification in notifications:
        notification["_id"] = str(notification["_id"])
    
    return {
        "success": True,
        "count": len(notifications),
        "notifications": notifications
    }


@router.get("/unread-count", response_model=dict)
async def get_unread_count(
    current_user: TokenData = Depends(get_current_user)
):
    """
    Get unread notification count
    """
    count = await notification_service.get_unread_count(current_user.user_id)
    
    return {
        "success": True,
        "count": count
    }


@router.post("/{notification_id}/read", response_model=dict)
async def mark_as_read(
    notification_id: str,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Mark a notification as read
    """
    success = await notification_service.mark_as_read(
        notification_id=notification_id,
        user_id=current_user.user_id
    )
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    
    return {
        "success": True,
        "message": "Notification marked as read"
    }


@router.post("/read-all", response_model=dict)
async def mark_all_as_read(
    current_user: TokenData = Depends(get_current_user)
):
    """
    Mark all notifications as read
    """
    count = await notification_service.mark_all_as_read(current_user.user_id)
    
    return {
        "success": True,
        "message": f"Marked {count} notifications as read",
        "count": count
    }


@router.post("/{notification_id}/archive", response_model=dict)
async def archive_notification(
    notification_id: str,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Archive a notification
    """
    success = await notification_service.archive_notification(
        notification_id=notification_id,
        user_id=current_user.user_id
    )
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    
    return {
        "success": True,
        "message": "Notification archived"
    }


@router.post("/create", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_notification(
    notification_data: NotificationCreate,
    current_user: TokenData = Depends(require_admin)
):
    """
    Create a notification (Admin only)
    
    Requires: Admin role
    """
    notification = await notification_service.create_notification(
        recipient=notification_data.recipient,
        type=notification_data.type,
        title=notification_data.title,
        message=notification_data.message,
        sender=current_user.user_id,
        redirect_url=notification_data.redirect_url
    )
    
    notification["_id"] = str(notification["_id"])
    
    return {
        "success": True,
        "message": "Notification created successfully",
        "notification": notification
    }


# ==================== PREFERENCES ENDPOINT ====================

from pydantic import BaseModel, Field
from app.config.database import users_collection

class NotificationPreferences(BaseModel):
    email_notifications: bool = Field(True, description="Receive email notifications")
    push_notifications: bool = Field(True, description="Receive push notifications")
    task_updates: bool = Field(True, description="Notifications for task updates")
    chat_messages: bool = Field(True, description="Notifications for new messages")
    expert_matches: bool = Field(True, description="Notifications for expert matches")
    marketing: bool = Field(False, description="Marketing and promotional notifications")


@router.get("/preferences", response_model=dict)
async def get_notification_preferences(
    current_user: TokenData = Depends(get_current_user)
):
    """
    Get user's notification preferences
    """
    user = await users_collection().find_one({"_id": ObjectId(current_user.user_id)})
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Return preferences or defaults
    preferences = user.get("notification_preferences", {
        "email_notifications": True,
        "push_notifications": True,
        "task_updates": True,
        "chat_messages": True,
        "expert_matches": True,
        "marketing": False
    })
    
    return {
        "success": True,
        "preferences": preferences
    }


@router.put("/preferences", response_model=dict)
async def update_notification_preferences(
    preferences: NotificationPreferences,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Update user's notification preferences
    
    - **email_notifications**: Receive email notifications
    - **push_notifications**: Receive push notifications
    - **task_updates**: Notifications for task updates
    - **chat_messages**: Notifications for new messages
    - **expert_matches**: Notifications for expert matches
    - **marketing**: Marketing and promotional notifications
    """
    result = await users_collection().update_one(
        {"_id": ObjectId(current_user.user_id)},
        {"$set": {
            "notification_preferences": preferences.model_dump(),
            "updated_at": datetime.utcnow()
        }}
    )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return {
        "success": True,
        "message": "Notification preferences updated",
        "preferences": preferences.model_dump()
    }

