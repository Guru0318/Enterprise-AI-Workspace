"""Admin dashboard API routes."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import require_admin
from app.models.user import User
from app.models.task import Task
from app.models.chat import ChatSession, ChatMessage

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats")
def get_stats(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Get platform-wide stats — admin only."""
    total_users = db.query(User).count()
    active_users = db.query(User).filter(User.is_active == True).count()
    total_chats = db.query(ChatSession).count()
    total_messages = db.query(ChatMessage).count()
    total_tasks = db.query(Task).count()
    tasks_done = db.query(Task).filter(Task.status == "done").count()

    return {
        "users": {"total": total_users, "active": active_users},
        "ai_chat": {"sessions": total_chats, "messages": total_messages},
        "tasks": {"total": total_tasks, "completed": tasks_done},
    }


@router.get("/users")
def list_all_users(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """List all users with details."""
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [
        {
            "id": str(u.id),
            "email": u.email,
            "full_name": u.full_name,
            "role": u.role,
            "department": u.department,
            "is_active": u.is_active,
            "created_at": u.created_at,
        }
        for u in users
    ]
