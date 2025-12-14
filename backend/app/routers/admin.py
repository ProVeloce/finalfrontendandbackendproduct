"""
Admin Router
Handles admin operations including user management, analytics, and disputes
"""

from fastapi import APIRouter, HTTPException, status, Depends, Query
from typing import Optional
from datetime import datetime, timedelta
from bson import ObjectId

from app.config.database import (
    users_collection, experts_collection, tasks_collection, 
    disputes_collection, payments_collection, audit_logs_collection
)
from app.models.admin import (
    AdminUserUpdate, DisputeResolve, DisputeAssign, 
    DisputeStatus, DisputeResolution, AnalyticsResponse
)
from app.models.notification import MassNotificationCreate, NotificationType
from app.services.notification_service import notification_service
from app.services.audit_service import audit_service
from app.middleware.auth import get_current_user, TokenData, require_admin

router = APIRouter(prefix="/admin", tags=["Admin"])


# ==================== ANALYTICS ====================

@router.get("/analytics", response_model=dict)
async def get_analytics(
    current_user: TokenData = Depends(require_admin)
):
    """
    Get platform analytics
    
    Requires: Admin role
    """
    # Get counts
    total_users = await users_collection().count_documents({})
    total_experts = await experts_collection().count_documents({})
    total_tasks = await tasks_collection().count_documents({})
    active_tasks = await tasks_collection().count_documents({"status": {"$in": ["open", "in_progress"]}})
    completed_tasks = await tasks_collection().count_documents({"status": "completed"})
    active_disputes = await disputes_collection().count_documents({"status": {"$in": ["open", "in_review"]}})
    
    # Get total revenue (from payments)
    pipeline = [
        {"$match": {"status": "completed"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]
    revenue_result = await payments_collection().aggregate(pipeline).to_list(length=1)
    total_revenue = revenue_result[0]["total"] if revenue_result else 0
    
    # User growth (last 30 days)
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    user_growth_pipeline = [
        {"$match": {"created_at": {"$gte": thirty_days_ago}}},
        {"$group": {
            "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$created_at"}},
            "count": {"$sum": 1}
        }},
        {"$sort": {"_id": 1}}
    ]
    user_growth = await users_collection().aggregate(user_growth_pipeline).to_list(length=30)
    
    # Task stats by status
    task_stats_pipeline = [
        {"$group": {
            "_id": "$status",
            "count": {"$sum": 1}
        }}
    ]
    task_stats = await tasks_collection().aggregate(task_stats_pipeline).to_list(length=10)
    
    return {
        "success": True,
        "analytics": {
            "total_users": total_users,
            "total_experts": total_experts,
            "total_tasks": total_tasks,
            "active_tasks": active_tasks,
            "completed_tasks": completed_tasks,
            "total_revenue": total_revenue,
            "active_disputes": active_disputes,
            "user_growth": user_growth,
            "task_stats": task_stats
        }
    }


@router.get("/analytics/custom", response_model=dict)
async def get_custom_analytics(
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    current_user: TokenData = Depends(require_admin)
):
    """
    Get custom analytics for date range
    
    Requires: Admin role
    """
    date_filter = {}
    if start_date:
        date_filter["$gte"] = start_date
    if end_date:
        date_filter["$lte"] = end_date
    
    query = {}
    if date_filter:
        query["created_at"] = date_filter
    
    new_users = await users_collection().count_documents(query)
    new_experts = await experts_collection().count_documents(query)
    new_tasks = await tasks_collection().count_documents(query)
    
    return {
        "success": True,
        "period": {
            "start": start_date.isoformat() if start_date else None,
            "end": end_date.isoformat() if end_date else None
        },
        "analytics": {
            "new_users": new_users,
            "new_experts": new_experts,
            "new_tasks": new_tasks
        }
    }


# ==================== AUDIT LOGS ====================

@router.get("/audit-logs", response_model=dict)
async def get_audit_logs(
    user_id: Optional[str] = Query(None),
    action: Optional[str] = Query(None),
    resource: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: TokenData = Depends(require_admin)
):
    """
    Get audit logs
    
    Requires: Admin role
    """
    logs = await audit_service.get_audit_logs(
        user_id=user_id,
        action=action,
        resource=resource,
        skip=skip,
        limit=limit
    )
    
    for log in logs:
        log["_id"] = str(log["_id"])
    
    return {
        "success": True,
        "count": len(logs),
        "logs": logs
    }


# ==================== USER MANAGEMENT ====================

@router.get("/users", response_model=dict)
async def get_users(
    role: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: TokenData = Depends(require_admin)
):
    """
    Get all users
    
    Requires: Admin role
    """
    query = {}
    if role:
        query["role"] = role
    if is_active is not None:
        query["is_active"] = is_active
    
    cursor = users_collection().find(query).skip(skip).limit(limit)
    users = await cursor.to_list(length=limit)
    
    for user in users:
        user["_id"] = str(user["_id"])
        user.pop("password_hash", None)
    
    total = await users_collection().count_documents(query)
    
    return {
        "success": True,
        "count": len(users),
        "total": total,
        "users": users
    }


@router.get("/users/{user_id}", response_model=dict)
async def get_user(
    user_id: str,
    current_user: TokenData = Depends(require_admin)
):
    """
    Get user by ID
    
    Requires: Admin role
    """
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
    user.pop("password_hash", None)
    
    return {
        "success": True,
        "user": user
    }


@router.put("/users/{user_id}", response_model=dict)
async def update_user(
    user_id: str,
    update_data: AdminUserUpdate,
    current_user: TokenData = Depends(require_admin)
):
    """
    Update user
    
    Requires: Admin role
    """
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    
    if not update_dict:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields to update"
        )
    
    update_dict["updated_at"] = datetime.utcnow()
    
    try:
        result = await users_collection().update_one(
            {"_id": ObjectId(user_id)},
            {"$set": update_dict}
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID"
        )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Log action
    await audit_service.log_action(
        user_id=current_user.user_id,
        action="update_user",
        resource="users",
        resource_id=user_id,
        details={"updated_fields": list(update_dict.keys())}
    )
    
    user = await users_collection().find_one({"_id": ObjectId(user_id)})
    user["_id"] = str(user["_id"])
    user.pop("password_hash", None)
    
    return {
        "success": True,
        "message": "User updated successfully",
        "user": user
    }


@router.delete("/users/{user_id}", response_model=dict)
async def delete_user(
    user_id: str,
    current_user: TokenData = Depends(require_admin)
):
    """
    Delete user (soft delete by deactivating)
    
    Requires: Admin role
    """
    try:
        result = await users_collection().update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"is_active": False, "updated_at": datetime.utcnow()}}
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID"
        )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Log action
    await audit_service.log_action(
        user_id=current_user.user_id,
        action="delete_user",
        resource="users",
        resource_id=user_id
    )
    
    return {
        "success": True,
        "message": "User deleted successfully"
    }


# ==================== EXPERT MANAGEMENT ====================

@router.get("/experts", response_model=dict)
async def get_experts(
    verification_status: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: TokenData = Depends(require_admin)
):
    """
    Get all experts
    
    Requires: Admin role
    """
    query = {}
    if verification_status:
        query["verification_status"] = verification_status
    if is_active is not None:
        query["is_active"] = is_active
    
    cursor = experts_collection().find(query).skip(skip).limit(limit)
    experts = await cursor.to_list(length=limit)
    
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


@router.get("/experts/{expert_id}", response_model=dict)
async def get_expert(
    expert_id: str,
    current_user: TokenData = Depends(require_admin)
):
    """
    Get expert by ID
    
    Requires: Admin role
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


@router.post("/experts/{expert_id}/verify", response_model=dict)
async def verify_expert(
    expert_id: str,
    status_update: str = Query(..., alias="status", description="approved, rejected, or suspended"),
    reason: Optional[str] = Query(None),
    current_user: TokenData = Depends(require_admin)
):
    """
    Verify or reject an expert
    
    Requires: Admin role
    """
    if status_update not in ["approved", "rejected", "suspended"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid status. Must be approved, rejected, or suspended"
        )
    
    try:
        result = await experts_collection().update_one(
            {"_id": ObjectId(expert_id)},
            {"$set": {
                "verification_status": status_update,
                "verification_reason": reason,
                "updated_at": datetime.utcnow()
            }}
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid expert ID"
        )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expert not found"
        )
    
    # Log action
    await audit_service.log_action(
        user_id=current_user.user_id,
        action="verify_expert",
        resource="experts",
        resource_id=expert_id,
        details={"status": status_update, "reason": reason}
    )
    
    # Send notification to expert
    await notification_service.create_notification(
        recipient=expert_id,
        type=NotificationType.EXPERT,
        title=f"Verification {status_update.capitalize()}",
        message=reason or f"Your expert verification has been {status_update}.",
        sender=current_user.user_id
    )
    
    return {
        "success": True,
        "message": f"Expert {status_update} successfully"
    }


# ==================== TASK MANAGEMENT ====================

@router.get("/tasks", response_model=dict)
async def get_tasks(
    status_filter: Optional[str] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: TokenData = Depends(require_admin)
):
    """
    Get all tasks
    
    Requires: Admin role
    """
    query = {}
    if status_filter:
        query["status"] = status_filter
    
    cursor = tasks_collection().find(query).sort("created_at", -1).skip(skip).limit(limit)
    tasks = await cursor.to_list(length=limit)
    
    for task in tasks:
        task["_id"] = str(task["_id"])
    
    total = await tasks_collection().count_documents(query)
    
    return {
        "success": True,
        "count": len(tasks),
        "total": total,
        "tasks": tasks
    }


@router.get("/tasks/{task_id}", response_model=dict)
async def get_task(
    task_id: str,
    current_user: TokenData = Depends(require_admin)
):
    """
    Get task by ID
    
    Requires: Admin role
    """
    try:
        task = await tasks_collection().find_one({"_id": ObjectId(task_id)})
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid task ID"
        )
    
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )
    
    task["_id"] = str(task["_id"])
    
    return {
        "success": True,
        "task": task
    }


@router.put("/tasks/{task_id}", response_model=dict)
async def update_task(
    task_id: str,
    status_update: Optional[str] = Query(None, alias="status"),
    current_user: TokenData = Depends(require_admin)
):
    """
    Update task status
    
    Requires: Admin role
    """
    update_dict = {"updated_at": datetime.utcnow()}
    if status_update:
        update_dict["status"] = status_update
    
    try:
        result = await tasks_collection().update_one(
            {"_id": ObjectId(task_id)},
            {"$set": update_dict}
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid task ID"
        )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )
    
    task = await tasks_collection().find_one({"_id": ObjectId(task_id)})
    task["_id"] = str(task["_id"])
    
    return {
        "success": True,
        "message": "Task updated successfully",
        "task": task
    }


# ==================== DISPUTE MANAGEMENT ====================

@router.get("/disputes", response_model=dict)
async def get_disputes(
    status_filter: Optional[str] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: TokenData = Depends(require_admin)
):
    """
    Get all disputes
    
    Requires: Admin role
    """
    query = {}
    if status_filter:
        query["status"] = status_filter
    
    cursor = disputes_collection().find(query).sort("created_at", -1).skip(skip).limit(limit)
    disputes = await cursor.to_list(length=limit)
    
    for dispute in disputes:
        dispute["_id"] = str(dispute["_id"])
    
    total = await disputes_collection().count_documents(query)
    
    return {
        "success": True,
        "count": len(disputes),
        "total": total,
        "disputes": disputes
    }


@router.get("/disputes/{dispute_id}", response_model=dict)
async def get_dispute(
    dispute_id: str,
    current_user: TokenData = Depends(require_admin)
):
    """
    Get dispute by ID
    
    Requires: Admin role
    """
    try:
        dispute = await disputes_collection().find_one({"_id": ObjectId(dispute_id)})
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid dispute ID"
        )
    
    if not dispute:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dispute not found"
        )
    
    dispute["_id"] = str(dispute["_id"])
    
    return {
        "success": True,
        "dispute": dispute
    }


@router.post("/disputes/{dispute_id}/resolve", response_model=dict)
async def resolve_dispute(
    dispute_id: str,
    resolve_data: DisputeResolve,
    current_user: TokenData = Depends(require_admin)
):
    """
    Resolve a dispute
    
    Requires: Admin role
    """
    try:
        dispute = await disputes_collection().find_one({"_id": ObjectId(dispute_id)})
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid dispute ID"
        )
    
    if not dispute:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dispute not found"
        )
    
    await disputes_collection().update_one(
        {"_id": ObjectId(dispute_id)},
        {"$set": {
            "status": DisputeStatus.RESOLVED.value,
            "resolution": resolve_data.resolution.value,
            "resolution_details": resolve_data.resolution_details,
            "refund_amount": resolve_data.refund_amount,
            "resolved_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }}
    )
    
    # Log action
    await audit_service.log_action(
        user_id=current_user.user_id,
        action="resolve_dispute",
        resource="disputes",
        resource_id=dispute_id,
        details={"resolution": resolve_data.resolution.value}
    )
    
    # Notify parties
    await notification_service.create_notification(
        recipient=dispute["user_id"],
        type=NotificationType.DISPUTE,
        title="Dispute Resolved",
        message=f"Your dispute has been resolved: {resolve_data.resolution_details}",
        sender=current_user.user_id
    )
    
    return {
        "success": True,
        "message": "Dispute resolved successfully"
    }


@router.post("/disputes/{dispute_id}/assign", response_model=dict)
async def assign_dispute(
    dispute_id: str,
    assign_data: DisputeAssign,
    current_user: TokenData = Depends(require_admin)
):
    """
    Assign dispute to an admin
    
    Requires: Admin role
    """
    try:
        result = await disputes_collection().update_one(
            {"_id": ObjectId(dispute_id)},
            {"$set": {
                "assigned_admin": assign_data.admin_id,
                "status": DisputeStatus.IN_REVIEW.value,
                "updated_at": datetime.utcnow()
            }}
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid dispute ID"
        )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dispute not found"
        )
    
    return {
        "success": True,
        "message": "Dispute assigned successfully"
    }


# ==================== NOTIFICATIONS ====================

@router.post("/notifications/mass", response_model=dict, status_code=status.HTTP_201_CREATED)
async def send_mass_notification(
    notification_data: MassNotificationCreate,
    current_user: TokenData = Depends(require_admin)
):
    """
    Send mass notification to multiple users
    
    Requires: Admin role
    """
    notifications = await notification_service.create_mass_notification(
        recipient_ids=notification_data.recipient_ids,
        type=notification_data.type,
        title=notification_data.title,
        message=notification_data.message,
        sender=current_user.user_id,
        redirect_url=notification_data.redirect_url
    )
    
    return {
        "success": True,
        "message": f"Sent {len(notifications)} notifications",
        "count": len(notifications)
    }


# ==================== ANALYTICS EXPORT ====================

from fastapi.responses import Response
import json
import csv
from io import StringIO

@router.get("/analytics/export", response_model=dict)
async def export_analytics(
    format: str = Query("json", description="Export format: json or csv"),
    include_details: bool = Query(False, description="Include detailed data"),
    current_user: TokenData = Depends(require_admin)
):
    """
    Export analytics data
    
    - **format**: json or csv
    - **include_details**: Include detailed breakdown
    
    Requires: Admin role
    """
    # Gather analytics data
    total_users = await users_collection().count_documents({})
    total_experts = await experts_collection().count_documents({})
    total_tasks = await tasks_collection().count_documents({})
    active_tasks = await tasks_collection().count_documents({"status": {"$in": ["open", "in_progress"]}})
    completed_tasks = await tasks_collection().count_documents({"status": "completed"})
    active_disputes = await disputes_collection().count_documents({"status": {"$in": ["open", "in_review"]}})
    verified_experts = await experts_collection().count_documents({"verification_status": "approved"})
    
    # Revenue
    pipeline = [
        {"$match": {"status": "completed"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]
    revenue_result = await payments_collection().aggregate(pipeline).to_list(length=1)
    total_revenue = revenue_result[0]["total"] if revenue_result else 0
    
    # User growth (last 30 days)
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    new_users_30d = await users_collection().count_documents({"created_at": {"$gte": thirty_days_ago}})
    new_experts_30d = await experts_collection().count_documents({"created_at": {"$gte": thirty_days_ago}})
    
    analytics_data = {
        "export_date": datetime.utcnow().isoformat(),
        "summary": {
            "total_users": total_users,
            "total_experts": total_experts,
            "verified_experts": verified_experts,
            "total_tasks": total_tasks,
            "active_tasks": active_tasks,
            "completed_tasks": completed_tasks,
            "active_disputes": active_disputes,
            "total_revenue": total_revenue
        },
        "growth_30d": {
            "new_users": new_users_30d,
            "new_experts": new_experts_30d
        }
    }
    
    if include_details:
        # Task breakdown by status
        task_stats_pipeline = [
            {"$group": {"_id": "$status", "count": {"$sum": 1}}}
        ]
        task_stats = await tasks_collection().aggregate(task_stats_pipeline).to_list(length=10)
        analytics_data["task_breakdown"] = {stat["_id"]: stat["count"] for stat in task_stats}
        
        # Expert verification breakdown
        expert_stats_pipeline = [
            {"$group": {"_id": "$verification_status", "count": {"$sum": 1}}}
        ]
        expert_stats = await experts_collection().aggregate(expert_stats_pipeline).to_list(length=5)
        analytics_data["expert_verification"] = {stat["_id"]: stat["count"] for stat in expert_stats}
    
    if format.lower() == "csv":
        # Convert to CSV
        output = StringIO()
        writer = csv.writer(output)
        
        # Write headers and values
        writer.writerow(["Metric", "Value"])
        for key, value in analytics_data["summary"].items():
            writer.writerow([key, value])
        writer.writerow([])
        writer.writerow(["30 Day Growth"])
        for key, value in analytics_data["growth_30d"].items():
            writer.writerow([key, value])
        
        csv_content = output.getvalue()
        
        return Response(
            content=csv_content,
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=analytics_export.csv"}
        )
    
    return {
        "success": True,
        "format": "json",
        "data": analytics_data
    }

