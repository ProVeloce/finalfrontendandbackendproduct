"""
Tasks Router
Handles task management operations
"""

from fastapi import APIRouter, HTTPException, status, Depends, Query
from typing import Optional
from datetime import datetime
from bson import ObjectId

from app.config.database import tasks_collection
from app.models.task import TaskCreate, TaskUpdate, TaskResponse, TaskStatus
from app.middleware.auth import get_current_user, TokenData, require_user

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.get("", response_model=dict)
async def get_user_tasks(
    status_filter: Optional[TaskStatus] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: TokenData = Depends(get_current_user)
):
    """
    Get tasks for current user
    """
    query = {"user_id": current_user.user_id}
    
    if status_filter:
        query["status"] = status_filter.value
    
    cursor = tasks_collection().find(query).sort("created_at", -1).skip(skip).limit(limit)
    tasks = await cursor.to_list(length=limit)
    
    for task in tasks:
        task["_id"] = str(task["_id"])
    
    total = await tasks_collection().count_documents({"user_id": current_user.user_id})
    
    return {
        "success": True,
        "count": len(tasks),
        "total": total,
        "tasks": tasks
    }


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_task(
    task_data: TaskCreate,
    current_user: TokenData = Depends(require_user)
):
    """
    Create a new task
    
    Requires: User role
    """
    task_doc = {
        "user_id": current_user.user_id,
        "expert_id": None,
        "title": task_data.title,
        "description": task_data.description,
        "category": task_data.category,
        "budget": task_data.budget.model_dump(),
        "deadline": task_data.deadline,
        "status": TaskStatus.OPEN.value,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    result = await tasks_collection().insert_one(task_doc)
    task_doc["_id"] = str(result.inserted_id)
    
    return {
        "success": True,
        "message": "Task created successfully",
        "task": task_doc
    }


@router.get("/{task_id}", response_model=dict)
async def get_task(
    task_id: str,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Get task by ID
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
    
    # Check access
    if (task["user_id"] != current_user.user_id and 
        task.get("expert_id") != current_user.user_id and 
        current_user.role != "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    task["_id"] = str(task["_id"])
    
    return {
        "success": True,
        "task": task
    }


@router.put("/{task_id}", response_model=dict)
async def update_task(
    task_id: str,
    update_data: TaskUpdate,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Update a task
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
    
    # Check ownership (only owner or admin can update)
    if task["user_id"] != current_user.user_id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this task"
        )
    
    update_dict = {}
    for k, v in update_data.model_dump().items():
        if v is not None:
            if k == "budget":
                update_dict[k] = v.model_dump() if hasattr(v, 'model_dump') else v
            elif k == "status":
                update_dict[k] = v.value if hasattr(v, 'value') else v
            else:
                update_dict[k] = v
    
    if not update_dict:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields to update"
        )
    
    update_dict["updated_at"] = datetime.utcnow()
    
    await tasks_collection().update_one(
        {"_id": ObjectId(task_id)},
        {"$set": update_dict}
    )
    
    task = await tasks_collection().find_one({"_id": ObjectId(task_id)})
    task["_id"] = str(task["_id"])
    
    return {
        "success": True,
        "message": "Task updated successfully",
        "task": task
    }


@router.delete("/{task_id}", response_model=dict)
async def delete_task(
    task_id: str,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Delete a task (soft delete by setting status to cancelled)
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
    
    # Check ownership
    if task["user_id"] != current_user.user_id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this task"
        )
    
    # Soft delete
    await tasks_collection().update_one(
        {"_id": ObjectId(task_id)},
        {"$set": {
            "status": TaskStatus.CANCELLED.value,
            "updated_at": datetime.utcnow()
        }}
    )
    
    return {
        "success": True,
        "message": "Task deleted successfully"
    }


@router.post("/{task_id}/assign", response_model=dict)
async def assign_task(
    task_id: str,
    expert_id: str,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Assign a task to an expert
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
    
    # Check ownership
    if task["user_id"] != current_user.user_id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to assign this task"
        )
    
    await tasks_collection().update_one(
        {"_id": ObjectId(task_id)},
        {"$set": {
            "expert_id": expert_id,
            "status": TaskStatus.IN_PROGRESS.value,
            "updated_at": datetime.utcnow()
        }}
    )
    
    task = await tasks_collection().find_one({"_id": ObjectId(task_id)})
    task["_id"] = str(task["_id"])
    
    return {
        "success": True,
        "message": "Task assigned successfully",
        "task": task
    }


# ==================== TASK LIFECYCLE ENDPOINTS ====================
# Status flow: created → assigned → in_progress → completed → closed

@router.post("/{task_id}/start", response_model=dict)
async def start_task(
    task_id: str,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Start working on a task (change status to in_progress)
    
    Only the assigned expert can start the task.
    
    Status flow: open/assigned → **in_progress**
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
    
    # Check if user is the assigned expert
    if task.get("expert_id") != current_user.user_id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the assigned expert can start this task"
        )
    
    # Check current status
    valid_statuses = [TaskStatus.OPEN.value, "assigned"]
    if task.get("status") not in valid_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot start task. Current status: {task.get('status')}"
        )
    
    await tasks_collection().update_one(
        {"_id": ObjectId(task_id)},
        {"$set": {
            "status": TaskStatus.IN_PROGRESS.value,
            "started_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }}
    )
    
    task = await tasks_collection().find_one({"_id": ObjectId(task_id)})
    task["_id"] = str(task["_id"])
    
    return {
        "success": True,
        "message": "Task started - now in progress",
        "task": task
    }


@router.post("/{task_id}/complete", response_model=dict)
async def complete_task(
    task_id: str,
    completion_notes: Optional[str] = None,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Mark task as completed
    
    The assigned expert marks work as done. Task owner can then close it.
    
    Status flow: in_progress → **completed**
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
    
    # Check if user is the assigned expert
    if task.get("expert_id") != current_user.user_id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the assigned expert can complete this task"
        )
    
    # Check current status
    if task.get("status") != TaskStatus.IN_PROGRESS.value:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot complete task. Must be in_progress, currently: {task.get('status')}"
        )
    
    update_dict = {
        "status": TaskStatus.COMPLETED.value,
        "completed_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    if completion_notes:
        update_dict["completion_notes"] = completion_notes
    
    await tasks_collection().update_one(
        {"_id": ObjectId(task_id)},
        {"$set": update_dict}
    )
    
    task = await tasks_collection().find_one({"_id": ObjectId(task_id)})
    task["_id"] = str(task["_id"])
    
    return {
        "success": True,
        "message": "Task marked as completed!",
        "task": task
    }


@router.post("/{task_id}/cancel", response_model=dict)
async def cancel_task(
    task_id: str,
    cancel_reason: Optional[str] = None,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Cancel a task
    
    Task owner or admin can cancel. Refund may be applicable.
    
    Status flow: any → **cancelled**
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
    
    # Check ownership
    if task["user_id"] != current_user.user_id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to cancel this task"
        )
    
    # Check if already completed or cancelled
    if task.get("status") in [TaskStatus.COMPLETED.value, TaskStatus.CANCELLED.value]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot cancel task. Status: {task.get('status')}"
        )
    
    update_dict = {
        "status": TaskStatus.CANCELLED.value,
        "cancelled_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    if cancel_reason:
        update_dict["cancel_reason"] = cancel_reason
    
    await tasks_collection().update_one(
        {"_id": ObjectId(task_id)},
        {"$set": update_dict}
    )
    
    task = await tasks_collection().find_one({"_id": ObjectId(task_id)})
    task["_id"] = str(task["_id"])
    
    return {
        "success": True,
        "message": "Task cancelled",
        "task": task
    }


@router.post("/{task_id}/close", response_model=dict)
async def close_task(
    task_id: str,
    rating: Optional[int] = Query(None, ge=1, le=5, description="Rating 1-5"),
    feedback: Optional[str] = None,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Close a completed task (final status)
    
    Task owner closes after completion. Can include rating for expert.
    
    Status flow: completed → **closed**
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
    
    # Only task owner can close
    if task["user_id"] != current_user.user_id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the task owner can close this task"
        )
    
    # Must be completed first
    if task.get("status") != TaskStatus.COMPLETED.value:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Task must be completed before closing"
        )
    
    update_dict = {
        "status": "closed",
        "closed_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    if rating:
        update_dict["expert_rating"] = rating
    if feedback:
        update_dict["feedback"] = feedback
    
    await tasks_collection().update_one(
        {"_id": ObjectId(task_id)},
        {"$set": update_dict}
    )
    
    task = await tasks_collection().find_one({"_id": ObjectId(task_id)})
    task["_id"] = str(task["_id"])
    
    return {
        "success": True,
        "message": "Task closed successfully",
        "task": task
    }

