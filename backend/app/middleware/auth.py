"""
Authentication Dependencies
FastAPI dependencies for JWT validation and user authentication
"""

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional, List
from jose import JWTError

from app.services.auth_service import auth_service
from app.models.user import UserRole

# HTTP Bearer security scheme
security = HTTPBearer()


class TokenData:
    """Token data extracted from JWT"""
    def __init__(self, user_id: str, email: str, role: str):
        self.user_id = user_id
        self.email = email
        self.role = role


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> TokenData:
    """
    Validate JWT token and return current user data
    
    Raises:
        HTTPException: If token is invalid or expired
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        token = credentials.credentials
        payload = auth_service.decode_token(token)
        
        user_id: str = payload.get("sub")
        email: str = payload.get("email")
        role: str = payload.get("role")
        
        if user_id is None:
            raise credentials_exception
        
        return TokenData(user_id=user_id, email=email, role=role)
    
    except ValueError:
        raise credentials_exception
    except JWTError:
        raise credentials_exception


async def get_current_active_user(
    current_user: TokenData = Depends(get_current_user)
) -> TokenData:
    """Get current active user (checks if user exists in database)"""
    # Check if user exists in users or experts collection
    user = await auth_service.get_user_by_id(current_user.user_id)
    if not user:
        user = await auth_service.get_expert_by_id(current_user.user_id)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    
    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is disabled"
        )
    
    return current_user


def require_role(allowed_roles: List[str]):
    """
    Dependency factory for role-based access control
    
    Args:
        allowed_roles: List of allowed roles (e.g., ["admin", "user"])
    
    Returns:
        Dependency function that validates user role
    """
    async def role_checker(
        current_user: TokenData = Depends(get_current_active_user)
    ) -> TokenData:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required roles: {', '.join(allowed_roles)}"
            )
        return current_user
    
    return role_checker


# Pre-defined role dependencies
require_admin = require_role(["admin"])
require_expert = require_role(["expert"])
require_user = require_role(["user"])
require_user_or_expert = require_role(["user", "expert"])
require_any_authenticated = require_role(["user", "expert", "admin"])


async def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(HTTPBearer(auto_error=False))
) -> Optional[TokenData]:
    """
    Get current user if authenticated, None otherwise
    Used for endpoints that work with or without authentication
    """
    if credentials is None:
        return None
    
    try:
        token = credentials.credentials
        payload = auth_service.decode_token(token)
        
        user_id: str = payload.get("sub")
        email: str = payload.get("email")
        role: str = payload.get("role")
        
        if user_id is None:
            return None
        
        return TokenData(user_id=user_id, email=email, role=role)
    
    except (ValueError, JWTError):
        return None
