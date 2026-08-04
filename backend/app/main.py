"""
Enterprise AI Workspace — FastAPI Application Entry Point
All routes are registered here. This is what uvicorn runs.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base
# Import all models so Base.metadata knows about them
from app.models import user, chat, task, document, meeting  # noqa
from app.api.auth.routes import router as auth_router
from app.api.users.routes import router as users_router
from app.api.chat.routes import router as chat_router
from app.api.tasks.routes import router as tasks_router
from app.api.admin.routes import router as admin_router
from app.api.documents.routes import router as documents_router
from app.api.meetings.routes import router as meetings_router
from app.api.reports.routes import router as reports_router

# Create all tables on startup (in production, use Alembic migrations)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Enterprise AI Workspace API — AI-powered employee productivity platform",
    docs_url="/docs",       # Swagger UI at http://localhost:8000/docs
    redoc_url="/redoc",     # ReDoc UI at http://localhost:8000/redoc
)

# CORS — allows the Next.js frontend to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # permissive in dev — lock down in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all route modules
app.include_router(auth_router, prefix="/api/v1")
app.include_router(users_router, prefix="/api/v1")
app.include_router(chat_router, prefix="/api/v1")
app.include_router(tasks_router, prefix="/api/v1")
app.include_router(admin_router, prefix="/api/v1")
app.include_router(documents_router, prefix="/api/v1")
app.include_router(meetings_router, prefix="/api/v1")
app.include_router(reports_router, prefix="/api/v1")


@app.get("/", tags=["Health"])
def root():
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy"}
