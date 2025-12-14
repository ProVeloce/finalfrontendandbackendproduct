"""
Chat Router
Handles chat and messaging operations
"""

from fastapi import APIRouter, HTTPException, status, Depends, Query, UploadFile, File
from typing import Optional, List
from datetime import datetime
from bson import ObjectId
import os
import uuid

from app.config.database import chats_collection, messages_collection
from app.config.settings import settings
from app.models.chat import ChatCreate, ChatType, MessageCreate, MessageUpdate, MessageType
from app.middleware.auth import get_current_user, TokenData, require_admin

router = APIRouter(prefix="/chats", tags=["Chat"])


@router.post("/create", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_or_get_chat(
    chat_data: ChatCreate,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Create a new chat or get existing one
    """
    if not chat_data.participant_id and not chat_data.task_id and not chat_data.dispute_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Must provide participant_id, task_id, or dispute_id"
        )
    
    # Build query to find existing chat
    query = {
        "participants": {"$all": [current_user.user_id, chat_data.participant_id]} if chat_data.participant_id else None
    }
    
    if chat_data.task_id:
        query = {"task_id": chat_data.task_id}
    elif chat_data.dispute_id:
        query = {"dispute_id": chat_data.dispute_id}
    elif chat_data.participant_id:
        query = {"participants": {"$all": [current_user.user_id, chat_data.participant_id]}}
    
    # Check for existing chat
    existing_chat = await chats_collection().find_one(query)
    
    if existing_chat:
        existing_chat["_id"] = str(existing_chat["_id"])
        return {
            "success": True,
            "message": "Existing chat found",
            "chat": existing_chat,
            "is_new": False
        }
    
    # Create new chat
    participants = [current_user.user_id]
    if chat_data.participant_id:
        participants.append(chat_data.participant_id)
    
    chat_doc = {
        "participants": participants,
        "chat_type": chat_data.chat_type.value,
        "title": chat_data.title,
        "task_id": chat_data.task_id,
        "dispute_id": chat_data.dispute_id,
        "last_message": None,
        "last_message_at": None,
        "is_active": True,
        "is_archived": False,
        "created_at": datetime.utcnow()
    }
    
    result = await chats_collection().insert_one(chat_doc)
    chat_doc["_id"] = str(result.inserted_id)
    
    return {
        "success": True,
        "message": "Chat created successfully",
        "chat": chat_doc,
        "is_new": True
    }


@router.get("/user", response_model=dict)
async def get_user_chats(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: TokenData = Depends(get_current_user)
):
    """
    Get all chats for current user
    """
    cursor = chats_collection().find({
        "participants": current_user.user_id,
        "is_archived": False
    }).sort("last_message_at", -1).skip(skip).limit(limit)
    
    chats = await cursor.to_list(length=limit)
    
    for chat in chats:
        chat["_id"] = str(chat["_id"])
    
    return {
        "success": True,
        "count": len(chats),
        "chats": chats
    }


@router.get("/{chat_id}", response_model=dict)
async def get_chat(
    chat_id: str,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Get chat by ID
    """
    try:
        chat = await chats_collection().find_one({"_id": ObjectId(chat_id)})
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid chat ID"
        )
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    # Check access
    if current_user.user_id not in chat["participants"] and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    chat["_id"] = str(chat["_id"])
    
    return {
        "success": True,
        "chat": chat
    }


@router.post("/{chat_id}/archive", response_model=dict)
async def archive_chat(
    chat_id: str,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Archive a chat
    """
    try:
        chat = await chats_collection().find_one({"_id": ObjectId(chat_id)})
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid chat ID"
        )
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    if current_user.user_id not in chat["participants"] and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    await chats_collection().update_one(
        {"_id": ObjectId(chat_id)},
        {"$set": {"is_archived": True}}
    )
    
    return {
        "success": True,
        "message": "Chat archived successfully"
    }


@router.post("/{chat_id}/admin-join", response_model=dict)
async def admin_join_chat(
    chat_id: str,
    current_user: TokenData = Depends(require_admin)
):
    """
    Admin joins a chat
    
    Requires: Admin role
    """
    try:
        chat = await chats_collection().find_one({"_id": ObjectId(chat_id)})
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid chat ID"
        )
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    if current_user.user_id not in chat["participants"]:
        await chats_collection().update_one(
            {"_id": ObjectId(chat_id)},
            {"$push": {"participants": current_user.user_id}}
        )
    
    return {
        "success": True,
        "message": "Admin joined chat successfully"
    }


# ==================== MESSAGE ENDPOINTS ====================

@router.get("/{chat_id}/messages", response_model=dict)
async def get_chat_messages(
    chat_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: TokenData = Depends(get_current_user)
):
    """
    Get messages for a chat
    """
    try:
        chat = await chats_collection().find_one({"_id": ObjectId(chat_id)})
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid chat ID"
        )
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    if current_user.user_id not in chat["participants"] and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    cursor = messages_collection().find({
        "chat_id": chat_id,
        "is_deleted": False
    }).sort("created_at", -1).skip(skip).limit(limit)
    
    messages = await cursor.to_list(length=limit)
    
    for message in messages:
        message["_id"] = str(message["_id"])
    
    return {
        "success": True,
        "count": len(messages),
        "messages": messages
    }


@router.post("/{chat_id}/messages", response_model=dict, status_code=status.HTTP_201_CREATED)
async def send_message(
    chat_id: str,
    message_data: MessageCreate,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Send a message to a chat
    """
    try:
        chat = await chats_collection().find_one({"_id": ObjectId(chat_id)})
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid chat ID"
        )
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    if current_user.user_id not in chat["participants"] and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    message_doc = {
        "chat_id": chat_id,
        "sender": current_user.user_id,
        "content": message_data.content,
        "message_type": message_data.message_type.value,
        "attachments": message_data.attachments or [],
        "read_by": [],
        "is_edited": False,
        "is_deleted": False,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    result = await messages_collection().insert_one(message_doc)
    message_doc["_id"] = str(result.inserted_id)
    
    # Update chat's last message
    await chats_collection().update_one(
        {"_id": ObjectId(chat_id)},
        {"$set": {
            "last_message": str(result.inserted_id),
            "last_message_at": datetime.utcnow(),
            "is_active": True
        }}
    )
    
    return {
        "success": True,
        "message": "Message sent successfully",
        "data": message_doc
    }


@router.put("/{chat_id}/messages/{message_id}", response_model=dict)
async def update_message(
    chat_id: str,
    message_id: str,
    update_data: MessageUpdate,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Update a message
    """
    try:
        message = await messages_collection().find_one({
            "_id": ObjectId(message_id),
            "chat_id": chat_id
        })
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid message ID"
        )
    
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found"
        )
    
    if message["sender"] != current_user.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Can only edit your own messages"
        )
    
    await messages_collection().update_one(
        {"_id": ObjectId(message_id)},
        {"$set": {
            "content": update_data.content,
            "is_edited": True,
            "updated_at": datetime.utcnow()
        }}
    )
    
    message = await messages_collection().find_one({"_id": ObjectId(message_id)})
    message["_id"] = str(message["_id"])
    
    return {
        "success": True,
        "message": "Message updated successfully",
        "data": message
    }


@router.delete("/{chat_id}/messages/{message_id}", response_model=dict)
async def delete_message(
    chat_id: str,
    message_id: str,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Delete a message (soft delete)
    """
    try:
        message = await messages_collection().find_one({
            "_id": ObjectId(message_id),
            "chat_id": chat_id
        })
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid message ID"
        )
    
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found"
        )
    
    if message["sender"] != current_user.user_id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Can only delete your own messages"
        )
    
    await messages_collection().update_one(
        {"_id": ObjectId(message_id)},
        {"$set": {
            "is_deleted": True,
            "content": "[Message deleted]",
            "updated_at": datetime.utcnow()
        }}
    )
    
    return {
        "success": True,
        "message": "Message deleted successfully"
    }


@router.post("/{chat_id}/messages/read", response_model=dict)
async def mark_messages_as_read(
    chat_id: str,
    message_ids: Optional[List[str]] = None,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Mark messages as read
    """
    try:
        chat = await chats_collection().find_one({"_id": ObjectId(chat_id)})
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid chat ID"
        )
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    if current_user.user_id not in chat["participants"] and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    read_status = {
        "user": current_user.user_id,
        "read_at": datetime.utcnow()
    }
    
    if message_ids:
        # Mark specific messages as read
        for msg_id in message_ids:
            try:
                await messages_collection().update_one(
                    {
                        "_id": ObjectId(msg_id),
                        "chat_id": chat_id,
                        "sender": {"$ne": current_user.user_id},
                        "read_by.user": {"$ne": current_user.user_id}
                    },
                    {"$push": {"read_by": read_status}}
                )
            except Exception:
                pass
    else:
        # Mark all unread messages in chat as read
        await messages_collection().update_many(
            {
                "chat_id": chat_id,
                "sender": {"$ne": current_user.user_id},
                "read_by.user": {"$ne": current_user.user_id}
            },
            {"$push": {"read_by": read_status}}
        )
    
    return {
        "success": True,
        "message": "Messages marked as read"
    }


@router.post("/upload", response_model=dict)
async def upload_attachment(
    file: UploadFile = File(...),
    current_user: TokenData = Depends(get_current_user)
):
    """
    Upload a file attachment for chat
    """
    # Validate file type
    allowed_extensions = settings.ALLOWED_FILE_EXTENSIONS
    file_ext = file.filename.split(".")[-1].lower() if file.filename else ""
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type not allowed. Allowed: {', '.join(allowed_extensions)}"
        )
    
    # Create uploads directory
    upload_dir = os.path.join(settings.UPLOAD_DIR, "attachments")
    os.makedirs(upload_dir, exist_ok=True)
    
    # Generate unique filename
    filename = f"{current_user.user_id}_{uuid.uuid4().hex}.{file_ext}"
    file_path = os.path.join(upload_dir, filename)
    
    # Save file
    contents = await file.read()
    with open(file_path, "wb") as f:
        f.write(contents)
    
    return {
        "success": True,
        "message": "File uploaded successfully",
        "url": f"/uploads/attachments/{filename}",
        "filename": file.filename,
        "size": len(contents)
    }
