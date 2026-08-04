"""AI Report Generator + Email Generator routes."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.task import Task
from app.ai.gemini import chat_with_ai
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/reports", tags=["Reports & Email"])


class EmailRequest(BaseModel):
    subject: str
    bullet_points: str
    tone: Optional[str] = "professional"
    recipient: Optional[str] = ""


class ReportRequest(BaseModel):
    report_type: str  # weekly, monthly, project
    context: Optional[str] = ""


@router.post("/generate-email")
def generate_email(
    data: EmailRequest,
    current_user: User = Depends(get_current_user),
):
    """Generate a professional email from bullet points."""
    prompt = f"""Write a {data.tone} email with the following details:

Subject: {data.subject}
{"To: " + data.recipient if data.recipient else ""}
Key points to include:
{data.bullet_points}

Write a complete, well-structured email. Include greeting and sign-off.
The sender name is {current_user.full_name}."""

    email = chat_with_ai([], prompt)
    return {"email": email, "subject": data.subject}


@router.post("/generate-report")
def generate_report(
    data: ReportRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Generate an AI report based on user's activity."""
    # Get task stats
    total_tasks = db.query(Task).filter(Task.created_by == current_user.id).count()
    done_tasks = db.query(Task).filter(Task.created_by == current_user.id, Task.status == "done").count()
    pending_tasks = total_tasks - done_tasks

    prompt = f"""Generate a {data.report_type} report for {current_user.full_name} ({current_user.department or "General"} department).

Activity Summary:
- Total Tasks: {total_tasks}
- Completed Tasks: {done_tasks}
- Pending Tasks: {pending_tasks}
- Completion Rate: {round(done_tasks/total_tasks*100) if total_tasks > 0 else 0}%

Additional context: {data.context or "Standard reporting period"}

Generate a professional {data.report_type} report with:
1. Executive Summary
2. Key Accomplishments  
3. Metrics & Progress
4. Pending Items
5. Next Steps & Recommendations"""

    report = chat_with_ai([], prompt)
    return {
        "report": report,
        "report_type": data.report_type,
        "stats": {"total": total_tasks, "completed": done_tasks, "pending": pending_tasks}
    }
