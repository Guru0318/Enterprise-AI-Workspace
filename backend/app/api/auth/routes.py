"""
Authentication API routes.
POST /auth/register  — create account
POST /auth/login     — get JWT tokens
POST /auth/refresh   — refresh access token
GET  /auth/me        — get current user profile
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.schemas.user import UserRegister, UserLogin, TokenResponse, UserResponse, MessageResponse
from app.services.auth_service import register_user, login_user, refresh_access_token
from app.models.user import User
from pydantic import BaseModel

router = APIRouter(prefix="/auth", tags=["Authentication"])


class RefreshRequest(BaseModel):
    refresh_token: str


@router.post("/register", response_model=MessageResponse, status_code=201)
def register(data: UserRegister, db: Session = Depends(get_db)):
    """
    Register a new employee account.
    Default role is 'employee'. Admins can change roles later.
    """
    user = register_user(db, data)
    return {"message": f"Account created successfully. Welcome, {user.full_name}!"}


@router.post("/login", response_model=TokenResponse)
def login(data: UserLogin, db: Session = Depends(get_db)):
    """
    Login with email and password.
    Returns access_token (30 min) and refresh_token (7 days).
    """
    return login_user(db, data)


@router.post("/refresh", response_model=TokenResponse)
def refresh(body: RefreshRequest, db: Session = Depends(get_db)):
    """
    Get a new access token using refresh token.
    Call this when access token expires instead of asking user to login again.
    """
    return refresh_access_token(body.refresh_token, db)


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    """
    Get current logged-in user's profile.
    Requires valid Bearer token in Authorization header.
    """
    return current_user
