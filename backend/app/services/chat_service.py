"""
Chat service — business logic for chat sessions and AI responses.
"""
from sqlalchemy.orm import Session
from fastapi import HTTPException
from uuid import UUID
from typing import List
from app.models.chat import ChatSession, ChatMessage, MessageRole
from app.models.user import User
from app.ai.gemini import chat_with_ai, generate_title_for_chat


def create_session(db: Session, user: User, title: str = "New Chat") -> ChatSession:
    """Create a new chat session for a user."""
    session = ChatSession(user_id=user.id, title=title)
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def get_user_sessions(db: Session, user: User) -> List[ChatSession]:
    """Get all chat sessions for a user, newest first."""
    return (
        db.query(ChatSession)
        .filter(ChatSession.user_id == user.id)
        .order_by(ChatSession.updated_at.desc())
        .all()
    )


def get_session(db: Session, session_id: UUID, user: User) -> ChatSession:
    """Get a specific session — only if it belongs to the user."""
    session = db.query(ChatSession).filter(
        ChatSession.id == session_id,
        ChatSession.user_id == user.id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Chat session not found")
    return session


def send_message(db: Session, session_id: UUID, user: User, content: str) -> ChatMessage:
    """
    Send a user message and get AI response.
    Saves both messages to DB and returns the AI message.
    """
    session = get_session(db, session_id, user)

    # Save user message
    user_msg = ChatMessage(
        session_id=session.id,
        role=MessageRole.USER,
        content=content
    )
    db.add(user_msg)
    db.flush()

    # Build history for context
    history = [
        {"role": msg.role.value, "content": msg.content}
        for msg in session.messages
    ]

    # Get AI response
    ai_response_text = chat_with_ai(history, content)

    # Save AI response
    ai_msg = ChatMessage(
        session_id=session.id,
        role=MessageRole.ASSISTANT,
        content=ai_response_text
    )
    db.add(ai_msg)

    # Auto-generate title from first message
    if len(session.messages) == 0 and session.title == "New Chat":
        session.title = generate_title_for_chat(content)

    db.commit()
    db.refresh(ai_msg)
    return ai_msg


def delete_session(db: Session, session_id: UUID, user: User) -> None:
    """Delete a chat session and all its messages."""
    session = get_session(db, session_id, user)
    db.delete(session)
    db.commit()
