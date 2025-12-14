"""
Authentication Router
Handles user/expert registration, login, and token management
"""

from fastapi import APIRouter, HTTPException, status, Depends, Query
from fastapi.responses import RedirectResponse
from typing import Optional
from datetime import datetime

from app.models.user import UserCreate, UserLogin, RefreshTokenRequest, TokenResponse, UserRole
from app.models.expert import ExpertCreate
from app.services.auth_service import auth_service
from app.services.google_auth_service import google_auth_service
from app.middleware.auth import get_current_user, TokenData
from app.config.settings import settings

router = APIRouter(prefix="/auth", tags=["Authentication"])


# ==================== USER AUTH ====================

@router.post("/user/signup", response_model=dict, status_code=status.HTTP_201_CREATED)
async def user_signup(user_data: UserCreate):
    """
    Register a new user
    
    - **email**: Valid email address
    - **name**: User's name (2-50 characters)
    - **password**: Password (minimum 8 characters)
    """
    # Check if email already exists
    existing_user = await auth_service.get_user_by_email(user_data.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Also check experts collection
    existing_expert = await auth_service.get_expert_by_email(user_data.email)
    if existing_expert:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create user
    user = await auth_service.create_user(user_data)
    
    # Generate tokens
    token_response = auth_service.generate_token_response(user)
    
    # Store refresh token
    await auth_service.store_refresh_token(
        str(user["_id"]),
        token_response["refresh_token"],
        "user"
    )
    
    return {
        "success": True,
        "message": "User registered successfully",
        **token_response
    }


@router.post("/user/login", response_model=dict)
async def user_login(login_data: UserLogin):
    """
    Login as a user
    
    - **email**: User's email address
    - **password**: User's password
    """
    user = await auth_service.get_user_by_email(login_data.email)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if not auth_service.verify_password(login_data.password, user.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is disabled"
        )
    
    # Update last login
    await auth_service.update_last_login(str(user["_id"]), "users")
    
    # Generate tokens
    token_response = auth_service.generate_token_response(user)
    
    # Store refresh token
    await auth_service.store_refresh_token(
        str(user["_id"]),
        token_response["refresh_token"],
        "user"
    )
    
    return {
        "success": True,
        "message": "Login successful",
        **token_response
    }


# ==================== EXPERT AUTH ====================

@router.post("/expert/signup", response_model=dict, status_code=status.HTTP_201_CREATED)
async def expert_signup(expert_data: ExpertCreate):
    """
    Register a new expert
    
    - **email**: Valid email address
    - **name**: Expert's name (2-50 characters)
    - **password**: Password (minimum 8 characters)
    - **skills**: List of skills (optional)
    """
    # Check if email already exists
    existing_user = await auth_service.get_user_by_email(expert_data.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    existing_expert = await auth_service.get_expert_by_email(expert_data.email)
    if existing_expert:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create expert
    expert = await auth_service.create_expert(expert_data.model_dump())
    
    # Generate tokens
    token_response = auth_service.generate_token_response(expert, is_expert=True)
    
    # Store refresh token
    await auth_service.store_refresh_token(
        str(expert["_id"]),
        token_response["refresh_token"],
        "expert"
    )
    
    return {
        "success": True,
        "message": "Expert registered successfully",
        **token_response
    }


@router.post("/expert/login", response_model=dict)
async def expert_login(login_data: UserLogin):
    """
    Login as an expert
    
    - **email**: Expert's email address
    - **password**: Expert's password
    """
    expert = await auth_service.get_expert_by_email(login_data.email)
    
    if not expert:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if not auth_service.verify_password(login_data.password, expert.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if not expert.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is disabled"
        )
    
    # Update last login
    await auth_service.update_last_login(str(expert["_id"]), "experts")
    
    # Generate tokens
    token_response = auth_service.generate_token_response(expert, is_expert=True)
    
    # Store refresh token
    await auth_service.store_refresh_token(
        str(expert["_id"]),
        token_response["refresh_token"],
        "expert"
    )
    
    return {
        "success": True,
        "message": "Login successful",
        **token_response
    }


# ==================== ADMIN AUTH ====================

@router.post("/admin/login", response_model=dict)
async def admin_login(login_data: UserLogin):
    """
    Login as an admin
    
    - **email**: Admin's email address
    - **password**: Admin's password
    """
    user = await auth_service.get_user_by_email(login_data.email)
    
    if not user or user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin credentials"
        )
    
    if not auth_service.verify_password(login_data.password, user.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin credentials"
        )
    
    # Update last login
    await auth_service.update_last_login(str(user["_id"]), "users")
    
    # Generate tokens
    token_response = auth_service.generate_token_response(user)
    
    # Store refresh token
    await auth_service.store_refresh_token(
        str(user["_id"]),
        token_response["refresh_token"],
        "admin"
    )
    
    return {
        "success": True,
        "message": "Admin login successful",
        **token_response
    }


# ==================== GENERAL AUTH ====================

@router.post("/login", response_model=dict)
async def login(login_data: UserLogin):
    """
    General login endpoint - tries user first, then expert
    
    - **email**: Email address
    - **password**: Password
    - **user_type**: Optional - "user" or "expert"
    """
    user_type = login_data.user_type
    
    if user_type == "expert":
        return await expert_login(login_data)
    elif user_type == "user":
        return await user_login(login_data)
    
    # Try user first
    user = await auth_service.get_user_by_email(login_data.email)
    if user:
        if auth_service.verify_password(login_data.password, user.get("password_hash", "")):
            if not user.get("is_active", True):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Account is disabled"
                )
            
            await auth_service.update_last_login(str(user["_id"]), "users")
            token_response = auth_service.generate_token_response(user)
            await auth_service.store_refresh_token(
                str(user["_id"]),
                token_response["refresh_token"],
                "user"
            )
            
            return {"success": True, "message": "Login successful", **token_response}
    
    # Try expert
    expert = await auth_service.get_expert_by_email(login_data.email)
    if expert:
        if auth_service.verify_password(login_data.password, expert.get("password_hash", "")):
            if not expert.get("is_active", True):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Account is disabled"
                )
            
            await auth_service.update_last_login(str(expert["_id"]), "experts")
            token_response = auth_service.generate_token_response(expert, is_expert=True)
            await auth_service.store_refresh_token(
                str(expert["_id"]),
                token_response["refresh_token"],
                "expert"
            )
            
            return {"success": True, "message": "Login successful", **token_response}
    
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid email or password"
    )


@router.post("/refresh", response_model=dict)
async def refresh_token(request: RefreshTokenRequest):
    """
    Refresh access token using refresh token
    
    - **refresh_token**: Valid refresh token
    """
    token_info = await auth_service.verify_refresh_token(request.refresh_token)
    
    if not token_info:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token"
        )
    
    user_id = token_info["user_id"]
    user_type = token_info["user_type"]
    
    # Get user/expert
    if user_type == "expert":
        user = await auth_service.get_expert_by_id(user_id)
        is_expert = True
    else:
        user = await auth_service.get_user_by_id(user_id)
        is_expert = False
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    
    # Revoke old refresh token
    await auth_service.revoke_refresh_token(request.refresh_token)
    
    # Generate new tokens
    token_response = auth_service.generate_token_response(user, is_expert=is_expert)
    
    # Store new refresh token
    await auth_service.store_refresh_token(
        user_id,
        token_response["refresh_token"],
        user_type
    )
    
    return {
        "success": True,
        "message": "Token refreshed successfully",
        **token_response
    }


@router.post("/logout", response_model=dict)
async def logout(
    request: RefreshTokenRequest,
    current_user: TokenData = Depends(get_current_user)
):
    """
    Logout and invalidate refresh token
    
    - **refresh_token**: Refresh token to invalidate
    """
    await auth_service.revoke_refresh_token(request.refresh_token)
    
    return {
        "success": True,
        "message": "Logged out successfully"
    }


# ==================== GOOGLE OAUTH ====================

@router.get("/google/login", response_model=dict)
async def google_login(user_type: str = Query("user", enum=["user", "expert"])):
    """
    Get Google OAuth URL
    
    - **user_type**: "user" or "expert"
    
    Returns the Google OAuth URL to redirect the user to.
    """
    if not settings.GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google OAuth is not configured"
        )
    
    try:
        auth_url = google_auth_service.get_auth_url(user_type)
        return {
            "success": True,
            "auth_url": auth_url,
            "user_type": user_type
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/google/callback")
async def google_callback(
    code: str = Query(..., description="Authorization code from Google"),
    state: str = Query("user", description="User type from state parameter")
):
    """
    Handle Google OAuth callback
    
    This endpoint is called by Google after user authentication.
    It exchanges the code for tokens and creates/retrieves the user.
    """
    user_type = state  # user_type is passed via state parameter
    
    try:
        # Exchange code for tokens
        tokens = await google_auth_service.exchange_code_for_tokens(code)
        
        # Get user info from Google
        google_user = await google_auth_service.get_user_info(tokens["access_token"])
        
        # Find or create user
        user = await google_auth_service.find_or_create_user(google_user, user_type)
        
        # Update last login
        is_expert = user_type == "expert"
        collection_name = "experts" if is_expert else "users"
        await auth_service.update_last_login(str(user["_id"]), collection_name)
        
        # Generate JWT tokens
        token_response = auth_service.generate_token_response(user, is_expert=is_expert)
        
        # Store refresh token
        await auth_service.store_refresh_token(
            str(user["_id"]),
            token_response["refresh_token"],
            user_type
        )
        
        # Redirect to frontend with tokens
        frontend_url = settings.FRONTEND_URL
        access_token = token_response["access_token"]
        refresh_token = token_response["refresh_token"]
        
        redirect_url = f"{frontend_url}/auth/google/callback?access_token={access_token}&refresh_token={refresh_token}&user_type={user_type}"
        
        return RedirectResponse(url=redirect_url)
        
    except ValueError as e:
        # Redirect to frontend with error
        error_url = f"{settings.FRONTEND_URL}/login?error={str(e)}"
        return RedirectResponse(url=error_url)
    except Exception as e:
        error_url = f"{settings.FRONTEND_URL}/login?error=Authentication failed"
        return RedirectResponse(url=error_url)


@router.post("/google/token", response_model=dict)
async def google_token_auth(
    code: str = Query(..., description="Authorization code from Google"),
    user_type: str = Query("user", enum=["user", "expert"])
):
    """
    Exchange Google authorization code for JWT tokens
    
    Alternative to the callback flow for SPA applications.
    Returns tokens directly instead of redirecting.
    """
    try:
        # Exchange code for Google tokens
        google_tokens = await google_auth_service.exchange_code_for_tokens(code)
        
        # Get user info
        google_user = await google_auth_service.get_user_info(google_tokens["access_token"])
        
        # Find or create user
        user = await google_auth_service.find_or_create_user(google_user, user_type)
        
        # Update last login
        is_expert = user_type == "expert"
        collection_name = "experts" if is_expert else "users"
        await auth_service.update_last_login(str(user["_id"]), collection_name)
        
        # Generate JWT tokens
        token_response = auth_service.generate_token_response(user, is_expert=is_expert)
        
        # Store refresh token
        await auth_service.store_refresh_token(
            str(user["_id"]),
            token_response["refresh_token"],
            user_type
        )
        
        return {
            "success": True,
            "message": "Google authentication successful",
            **token_response
        }
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Authentication failed: {str(e)}"
        )


@router.get("/google/status")
async def google_auth_status():
    """
    Check if Google OAuth is configured
    """
    is_configured = bool(settings.GOOGLE_CLIENT_ID and settings.GOOGLE_CLIENT_SECRET)
    
    return {
        "success": True,
        "google_oauth_enabled": is_configured,
        "message": "Google OAuth is enabled" if is_configured else "Google OAuth is not configured"
    }
