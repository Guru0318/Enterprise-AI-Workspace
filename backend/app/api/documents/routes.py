"""Document upload and AI search routes."""
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, Form
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.document import Document
from app.ai.gemini import chat_with_ai
from pydantic import BaseModel

router = APIRouter(prefix="/documents", tags=["Documents"])


class SearchRequest(BaseModel):
    query: str
    document_id: UUID | None = None


@router.post("/upload", status_code=201)
async def upload_document(
    title: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Upload a document for AI search."""
    content = await file.read()
    text_content = ""

    # Extract text based on file type
    if file.filename.endswith(".txt"):
        text_content = content.decode("utf-8", errors="ignore")
    elif file.filename.endswith(".pdf"):
        try:
            import pypdf, io
            reader = pypdf.PdfReader(io.BytesIO(content))
            text_content = "\n".join(page.extract_text() or "" for page in reader.pages)
        except Exception:
            text_content = content.decode("utf-8", errors="ignore")
    else:
        text_content = content.decode("utf-8", errors="ignore")

    doc = Document(
        title=title,
        filename=file.filename,
        content=text_content[:50000],  # limit to 50k chars
        file_type=file.content_type,
        file_size=len(content),
        uploaded_by=current_user.id,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return {"id": str(doc.id), "title": doc.title, "filename": doc.filename, "message": "Document uploaded successfully"}


@router.get("/")
def list_documents(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """List all uploaded documents."""
    docs = db.query(Document).order_by(Document.created_at.desc()).all()
    return [{"id": str(d.id), "title": d.title, "filename": d.filename, "file_type": d.file_type, "created_at": d.created_at} for d in docs]


@router.post("/search")
def search_documents(
    data: SearchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Search documents using AI — ask questions in natural language."""
    if data.document_id:
        docs = db.query(Document).filter(Document.id == data.document_id).all()
    else:
        docs = db.query(Document).order_by(Document.created_at.desc()).limit(5).all()

    if not docs:
        return {"answer": "No documents found. Please upload documents first.", "sources": []}

    # Build context from documents
    context = "\n\n".join([
        f"Document: {doc.title}\n{doc.content[:3000]}"
        for doc in docs if doc.content
    ])

    prompt = f"""Based on the following company documents, answer this question: {data.query}

DOCUMENTS:
{context}

Answer based only on the documents provided. If the answer is not in the documents, say so."""

    answer = chat_with_ai([], prompt)
    return {
        "answer": answer,
        "sources": [{"id": str(d.id), "title": d.title} for d in docs]
    }


@router.delete("/{doc_id}")
def delete_document(doc_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    db.delete(doc)
    db.commit()
    return {"message": "Document deleted"}
