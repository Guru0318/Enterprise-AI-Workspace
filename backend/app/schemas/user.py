"""
Pydantic schemas for User.
These define what data comes IN (requests) and goes OUT (responses).
Keeps API contracts clean and validated automatically.
"""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from uuid import UUID
from app.models.user import UserRole


# --- Request Schemas (what the client sends) ---

class UserRegister(BaseModel):
    """Used for POST /auth/register"""
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=100)
    password: str = Field(min_length=8, max_length=100)
    department: Optional[str] = None


class UserLogin(BaseModel):
    """Used for POST /auth/login"""
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    """Used for PATCH /users/me"""
    full_name: Optional[str] = Field(None, min_length=2, max_length=100)
    department: Optional[str] = None
    avatar_url: Optional[str] = None


# --- Response Schemas (what the server sends back) ---

class UserResponse(BaseModel):
    """Safe user data — never includes password"""
    id: UUID
    email: str
    full_name: str
    role: UserRole
    department: Optional[str]
    is_active: bool
    is_verified: bool
    avatar_url: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True  # allows reading from SQLAlchemy model


class TokenResponse(BaseModel):
    """Response after successful login"""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


class MessageResponse(BaseModel):
    """Generic message response"""
    message: str
