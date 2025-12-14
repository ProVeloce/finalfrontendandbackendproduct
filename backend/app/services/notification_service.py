"""
Notification Service
Handles notification creation and management
"""

from datetime import datetime
from typing import List, Optional
from bson import ObjectId

from app.config.database import notifications_collection
from app.models.notification import NotificationCreate, NotificationType


class NotificationService:
    """Notification service for creating and managing notifications"""
    
    @staticmethod
    async def create_notification(
        recipient: str,
        type: NotificationType,
        title: str,
        message: str,
        sender: Optional[str] = None,
        redirect_url: Optional[str] = None,
        metadata: Optional[dict] = None
    ) -> dict:
        """Create a new notification"""
        notification_doc = {
            "recipient": recipient,
            "sender": sender,
            "type": type.value,
            "title": title,
            "message": message,
            "redirect_url": redirect_url,
            "metadata": metadata,
            "is_read": False,
            "is_archived": False,
            "created_at": datetime.utcnow(),
            "read_at": None
        }
        
        result = await notifications_collection().insert_one(notification_doc)
        notification_doc["_id"] = result.inserted_id
        
        return notification_doc
    
    @staticmethod
    async def create_mass_notification(
        recipient_ids: List[str],
        type: NotificationType,
        title: str,
        message: str,
        sender: Optional[str] = None,
        redirect_url: Optional[str] = None
    ) -> List[dict]:
        """Create notifications for multiple recipients"""
        notifications = []
        
        for recipient_id in recipient_ids:
            notification_doc = {
                "recipient": recipient_id,
                "sender": sender,
                "type": type.value,
                "title": title,
                "message": message,
                "redirect_url": redirect_url,
                "is_read": False,
                "is_archived": False,
                "created_at": datetime.utcnow(),
                "read_at": None
            }
            notifications.append(notification_doc)
        
        if notifications:
            result = await notifications_collection().insert_many(notifications)
            for i, id in enumerate(result.inserted_ids):
                notifications[i]["_id"] = id
        
        return notifications
    
    @staticmethod
    async def get_user_notifications(
        user_id: str,
        skip: int = 0,
        limit: int = 50,
        include_archived: bool = False
    ) -> List[dict]:
        """Get notifications for a user"""
        query = {"recipient": user_id}
        if not include_archived:
            query["is_archived"] = False
        
        cursor = notifications_collection().find(query).sort("created_at", -1).skip(skip).limit(limit)
        notifications = await cursor.to_list(length=limit)
        
        return notifications
    
    @staticmethod
    async def get_unread_count(user_id: str) -> int:
        """Get unread notification count for a user"""
        count = await notifications_collection().count_documents({
            "recipient": user_id,
            "is_read": False,
            "is_archived": False
        })
        return count
    
    @staticmethod
    async def mark_as_read(notification_id: str, user_id: str) -> bool:
        """Mark a notification as read"""
        result = await notifications_collection().update_one(
            {"_id": ObjectId(notification_id), "recipient": user_id},
            {"$set": {"is_read": True, "read_at": datetime.utcnow()}}
        )
        return result.modified_count > 0
    
    @staticmethod
    async def mark_all_as_read(user_id: str) -> int:
        """Mark all notifications as read for a user"""
        result = await notifications_collection().update_many(
            {"recipient": user_id, "is_read": False},
            {"$set": {"is_read": True, "read_at": datetime.utcnow()}}
        )
        return result.modified_count
    
    @staticmethod
    async def archive_notification(notification_id: str, user_id: str) -> bool:
        """Archive a notification"""
        result = await notifications_collection().update_one(
            {"_id": ObjectId(notification_id), "recipient": user_id},
            {"$set": {"is_archived": True}}
        )
        return result.modified_count > 0


notification_service = NotificationService()
