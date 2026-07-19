"""
AI Chat API routes.
POST   /chat/sessions           — create new chat session
GET    /chat/sessions           — list all sessions
GET    /chat/sessions/{id}      — get session with messages
POST   /chat/sessions/{id}/message — send message, get AI reply
DELETE /chat/sessions/{id}      — delete session
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.chat import (
    ChatSessionCreate, ChatSessionResponse,
    ChatSessionSummary, ChatMessageCreate, ChatMessageResponse
)
from app.services.chat_service import (
    create_session, get_user_sessions,
    get_session, send_message, delete_session
)
from app.schemas.user import MessageResponse

router = APIRouter(prefix="/chat", tags=["AI Chat"])


@router.post("/sessions", response_model=ChatSessionResponse, status_code=201)
def new_session(
    data: ChatSessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new AI chat session."""
    return create_session(db, current_user, data.title)


@router.get("/sessions", response_model=List[ChatSessionSummary])
def list_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all chat sessions for current user."""
    return get_user_sessions(db, current_user)


@router.get("/sessions/{session_id}", response_model=ChatSessionResponse)
def get_chat_session(
    session_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a chat session with all its messages."""
    return get_session(db, session_id, current_user)


@router.post("/sessions/{session_id}/message", response_model=ChatMessageResponse)
def chat(
    session_id: UUID,
    data: ChatMessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Send a message to AI and get response.
    This is the core AI chat endpoint.
    """
    return send_message(db, session_id, current_user, data.content)


@router.delete("/sessions/{session_id}", response_model=MessageResponse)
def remove_session(
    session_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a chat session and all messages."""
    delete_session(db, session_id, current_user)
    return {"message": "Chat session deleted"}
