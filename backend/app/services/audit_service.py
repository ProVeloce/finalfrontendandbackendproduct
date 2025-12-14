"""
Audit Service
Handles audit logging for admin actions
"""

from datetime import datetime
from typing import Optional, List
from bson import ObjectId

from app.config.database import audit_logs_collection


class AuditService:
    """Audit service for logging admin and system actions"""
    
    @staticmethod
    async def log_action(
        user_id: str,
        action: str,
        resource: str,
        resource_id: Optional[str] = None,
        details: Optional[dict] = None,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None
    ) -> dict:
        """Log an action to the audit log"""
        log_doc = {
            "user_id": user_id,
            "action": action,
            "resource": resource,
            "resource_id": resource_id,
            "details": details,
            "ip_address": ip_address,
            "user_agent": user_agent,
            "created_at": datetime.utcnow()
        }
        
        result = await audit_logs_collection().insert_one(log_doc)
        log_doc["_id"] = result.inserted_id
        
        return log_doc
    
    @staticmethod
    async def get_audit_logs(
        user_id: Optional[str] = None,
        action: Optional[str] = None,
        resource: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        skip: int = 0,
        limit: int = 50
    ) -> List[dict]:
        """Get audit logs with optional filtering"""
        query = {}
        
        if user_id:
            query["user_id"] = user_id
        if action:
            query["action"] = action
        if resource:
            query["resource"] = resource
        if start_date:
            query["created_at"] = {"$gte": start_date}
        if end_date:
            if "created_at" in query:
                query["created_at"]["$lte"] = end_date
            else:
                query["created_at"] = {"$lte": end_date}
        
        cursor = audit_logs_collection().find(query).sort("created_at", -1).skip(skip).limit(limit)
        logs = await cursor.to_list(length=limit)
        
        return logs
    
    @staticmethod
    async def get_logs_count(
        user_id: Optional[str] = None,
        action: Optional[str] = None,
        resource: Optional[str] = None
    ) -> int:
        """Get total count of audit logs"""
        query = {}
        if user_id:
            query["user_id"] = user_id
        if action:
            query["action"] = action
        if resource:
            query["resource"] = resource
        
        return await audit_logs_collection().count_documents(query)


audit_service = AuditService()
