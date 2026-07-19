# Enterprise AI Workspace

An AI-powered employee productivity platform built for enterprise use.

## Features

- 🤖 **AI Chat** — Company-wide ChatGPT powered by Google Gemini
- 📄 **Document Search** — RAG-based search across company documents
- 🎙️ **Meeting Summarizer** — Auto-summarize meetings and extract action items
- ✉️ **AI Email Generator** — Draft professional emails from bullet points
- 📊 **AI Report Generator** — Generate weekly/monthly reports automatically
- ✅ **Task Management** — Kanban board with AI-powered task creation
- 👥 **Employee Dashboard** — Personalized workspace for every employee
- 🛡️ **Admin Dashboard** — User management, analytics, audit logs
- 🔐 **Auth + RBAC** — JWT authentication with role-based access control

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 + TypeScript + Tailwind CSS |
| Backend | FastAPI (Python 3.13) |
| Database | PostgreSQL |
| Cache | Redis |
| AI/LLM | LangChain + Google Gemini |
| Vector DB | Qdrant |
| Storage | AWS S3 |
| Auth | JWT + OAuth2 |
| Containers | Docker + Docker Compose |
| CI/CD | GitHub Actions |

## Getting Started

### Prerequisites
- Python 3.13+
- Node.js 20+
- Docker Desktop

### Run with Docker
```bash
docker compose up -d
```

### Backend (manual)
```bash
cd backend
py -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend (manual)
```bash
cd frontend
npm install
npm run dev
```

## Project Structure

```
Enterprise-AI-Workspace/
├── frontend/          # Next.js 15 app
├── backend/           # FastAPI app
├── docker/            # Dockerfiles
├── kubernetes/        # K8s manifests
├── scripts/           # Utility scripts
├── tests/             # Integration tests
└── .github/workflows/ # CI/CD pipelines
```

## License
MIT
