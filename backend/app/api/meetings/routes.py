"""Meeting summarizer routes."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.meeting import Meeting
from app.ai.gemini import chat_with_ai
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/meetings", tags=["Meetings"])


class MeetingCreate(BaseModel):
    title: str
    transcript: str
    meeting_date: Optional[str] = None


class MeetingResponse(BaseModel):
    id: str
    title: str
    summary: Optional[str]
    action_items: Optional[str]
    key_decisions: Optional[str]
    transcript: Optional[str]
    created_at: str

    class Config:
        from_attributes = True


@router.post("/summarize", status_code=201)
def summarize_meeting(
    data: MeetingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Submit meeting transcript and get AI summary, action items, and key decisions."""

    prompt = f"""Analyze this meeting transcript and provide:

1. SUMMARY (3-5 sentences)
2. ACTION ITEMS (bullet points with owner if mentioned)  
3. KEY DECISIONS (bullet points)

Meeting Title: {data.title}
Transcript:
{data.transcript[:8000]}

Format your response exactly as:
SUMMARY:
[summary here]

ACTION ITEMS:
[bullet points]

KEY DECISIONS:
[bullet points]"""

    result = chat_with_ai([], prompt)

    # Parse the result
    summary = ""
    action_items = ""
    key_decisions = ""

    if "SUMMARY:" in result:
        parts = result.split("ACTION ITEMS:")
        summary = parts[0].replace("SUMMARY:", "").strip()
        if len(parts) > 1:
            rest = parts[1].split("KEY DECISIONS:")
            action_items = rest[0].strip()
            if len(rest) > 1:
                key_decisions = rest[1].strip()

    meeting = Meeting(
        title=data.title,
        transcript=data.transcript,
        summary=summary or result,
        action_items=action_items,
        key_decisions=key_decisions,
        created_by=current_user.id,
    )
    db.add(meeting)
    db.commit()
    db.refresh(meeting)

    return {
        "id": str(meeting.id),
        "title": meeting.title,
        "summary": meeting.summary,
        "action_items": meeting.action_items,
        "key_decisions": meeting.key_decisions,
        "created_at": str(meeting.created_at),
    }


@router.get("/")
def list_meetings(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    meetings = db.query(Meeting).filter(Meeting.created_by == current_user.id).order_by(Meeting.created_at.desc()).all()
    return [{"id": str(m.id), "title": m.title, "summary": m.summary, "created_at": str(m.created_at)} for m in meetings]


@router.get("/{meeting_id}")
def get_meeting(meeting_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return {"id": str(meeting.id), "title": meeting.title, "summary": meeting.summary,
            "action_items": meeting.action_items, "key_decisions": meeting.key_decisions,
            "transcript": meeting.transcript, "created_at": str(meeting.created_at)}


@router.delete("/{meeting_id}")
def delete_meeting(meeting_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id, Meeting.created_by == current_user.id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    db.delete(meeting)
    db.commit()
    return {"message": "Meeting deleted"}
