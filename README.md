# 🤖 Enterprise AI Workspace

> An AI-powered employee productivity platform built for enterprise use.
> Built with FastAPI, Next.js 15, Google Gemini, PostgreSQL, and Docker.

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org)
[![Python](https://img.shields.io/badge/Python-3.13-blue)](https://python.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)](https://postgresql.org)

---

## 🚀 Features

| Module | Description |
|--------|-------------|
| 💬 **AI Chat** | Company-wide ChatGPT powered by Google Gemini with conversation history |
| 🔍 **Document Search** | RAG-based search — ask questions about uploaded company documents |
| 🎙️ **Meeting Summarizer** | Paste transcript → get AI summary, action items, key decisions |
| ✉️ **Email Generator** | Draft professional emails from bullet points in seconds |
| 📊 **Report Generator** | AI-generated weekly/monthly performance reports |
| ✅ **Task Manager** | Create, assign, track tasks with priority and status |
| 🛡️ **Admin Dashboard** | User management, platform analytics, audit logs |
| 🔐 **Auth + RBAC** | JWT authentication with Admin/Manager/Employee roles |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 + TypeScript + Tailwind CSS |
| Backend | FastAPI (Python 3.13) |
| Database | PostgreSQL 16 |
| Cache | Redis |
| AI/LLM | Google Gemini API + LangChain |
| Vector DB | Qdrant |
| Auth | JWT + OAuth2 |
| Containers | Docker + Docker Compose |
| CI/CD | GitHub Actions |

---

## 🏃 Quick Start

### Prerequisites
- Python 3.13+
- Node.js 20+
- PostgreSQL 16
- Docker Desktop (optional)

### 1. Clone the repository
```bash
git clone https://github.com/Guru0318/Enterprise-AI-Workspace.git
cd Enterprise-AI-Workspace
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
cp .env.example .env
# Edit .env — add your GEMINI_API_KEY and DATABASE_URL
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev -- --port 3000
```

### 4. Or use Docker (recommended)
```bash
docker compose up -d
```

### 5. Access the app
| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |

---

## 📁 Project Structure

```
Enterprise-AI-Workspace/
├── frontend/                  # Next.js 16 app
│   └── src/app/
│       ├── login/             # Authentication
│       ├── dashboard/         # Main dashboard
│       ├── chat/              # AI Chat
│       ├── tasks/             # Task Manager
│       ├── documents/         # Document Search
│       ├── meetings/          # Meeting Summarizer
│       ├── email/             # Email Generator
│       ├── reports/           # Report Generator
│       └── admin/             # Admin Dashboard
│
├── backend/                   # FastAPI app
│   └── app/
│       ├── api/               # Route handlers
│       ├── models/            # SQLAlchemy models
│       ├── schemas/           # Pydantic schemas
│       ├── services/          # Business logic
│       ├── ai/                # Gemini AI integration
│       └── core/              # Config, DB, Security
│
├── docker/                    # Dockerfiles
├── kubernetes/                # K8s manifests
└── .github/workflows/         # CI/CD pipelines
```

---

## 🔑 Environment Variables

Create `backend/.env` from `backend/.env.example`:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/ai_workspace
GEMINI_API_KEY=your_gemini_api_key_here
JWT_SECRET_KEY=your_secret_key_here
```

Get your free Gemini API key at: https://aistudio.google.com/app/apikey

---

## 🔐 Default Roles

| Role | Permissions |
|------|------------|
| **Admin** | Full access, user management, analytics |
| **Manager** | Team access, reports, task assignment |
| **Employee** | Personal workspace, AI tools |

---

## 📊 API Documentation

Full interactive API docs available at `http://localhost:8000/docs`

Includes all endpoints for:
- Authentication (register, login, refresh, profile)
- Users (list, update, role management)
- AI Chat (sessions, messages)
- Tasks (CRUD operations)
- Documents (upload, search)
- Meetings (summarize, list)
- Reports & Emails (generate)
- Admin (stats, user management)

---

## 🐳 Docker Deployment

```bash
docker compose up -d
```

Starts:
- PostgreSQL database
- Redis cache
- Qdrant vector database
- FastAPI backend
- Next.js frontend

---

## 👨‍💻 Developer

**Gurudev**
- GitHub: [@Guru0318](https://github.com/Guru0318)
- Project: Enterprise AI Workspace

---

## 📄 License

MIT License — free to use for learning and portfolio purposes.
