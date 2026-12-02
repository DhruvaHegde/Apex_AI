# Apex AI

### Agentic Offline AI Learning Assistant

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Language-3178C6?logo=typescript&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-Local%20AI-black)
![Python](https://img.shields.io/badge/Python-Backend-3776AB?logo=python&logoColor=white)

## Overview

Apex AI is an offline-first AI learning assistant designed to make personalized education accessible in environments with limited internet connectivity. It combines locally hosted large language models, document-based assistance, interactive learning tools and progress tracking in a unified web application.

By running AI inference through Ollama, Apex AI is designed to reduce dependence on cloud-based AI services and keep learning interactions local. Initial installation and model downloads require internet access.

## Key Features

| Feature | Description |
| --- | --- |
| AI learning assistant | Ask questions and explore educational concepts using local language models. |
| Document assistance | Upload study materials and use retrieval-augmented generation (RAG) to support document-based answers. |
| Conversation history | Store and revisit previous learning conversations. |
| AI quizzes | Generate practice questions and track quiz attempts. |
| Learning dashboard | Access learning tools and monitor study activity. |
| Progress tracking | Track study sessions, learning activities and progress snapshots. |
| Translation | Access multilingual learning assistance through the translation module. |
| User accounts | Register, sign in and manage profile information. |
| Personalization | Manage user settings and interface themes. |

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, CSS |
| Backend | Python, FastAPI, Uvicorn |
| Database | MySQL, SQLAlchemy |
| Database migrations | Alembic |
| Artificial intelligence | Ollama, configurable local LLMs |
| Document processing | Document extraction, chunking and RAG |
| Testing | Pytest |
| Version control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    U[Student / Learner] --> UI[React + TypeScript Frontend]
    UI <-->|REST API| API[FastAPI Backend]
    API --> AUTH[Authentication and User Management]
    API --> LEARN[Learning, Quizzes and Progress]
    API --> CHAT[Chat and Translation]
    API --> DOC[Document Extraction and Chunking]
    DOC --> RAG[RAG Service]
    CHAT --> RAG
    CHAT --> OLLAMA[Ollama Local LLM]
    RAG --> OLLAMA
    RAG <--> DB[(MySQL)]
    AUTH <--> DB
    LEARN <--> DB
    CHAT <--> DB
```

*Conceptual architecture based on the application modules.*

## Project Structure

```text
Apex_AI/
├── apex-ui/                 # React and TypeScript frontend
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── theme/
│   ├── .env.example
│   └── package.json
├── backend/                 # FastAPI backend
│   ├── alembic/             # Database migrations
│   ├── app/
│   │   ├── api/             # API routes
│   │   ├── core/            # Configuration and database
│   │   ├── models/          # Database models
│   │   ├── schemas/         # Data schemas
│   │   ├── services/        # AI and application services
│   │   └── main.py
│   ├── scripts/
│   ├── tests/
│   ├── .env.example
│   ├── alembic.ini
│   └── requirements.txt
├── test_ollama.py
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.10 (development environment)
- Node.js and npm compatible with the frontend dependencies
- MySQL Server
- Ollama
- Git

### 1. Clone the repository

```bash
git clone https://github.com/DhruvaHegde/Apex_AI.git
cd Apex_AI
```

### 2. Configure MySQL

Start your MySQL server. Create a database using the MySQL client:

```sql
CREATE DATABASE IF NOT EXISTS apex_ai;
```

Use a dedicated database user with appropriate permissions for the application.

### 3. Configure Ollama

Install Ollama from [ollama.com](https://ollama.com/). Download a supported model, for example:

```bash
ollama pull llama3.2
```

Start Ollama if it is not already running:

```bash
ollama serve
```

### 4. Set up the backend

From the repository root:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
```

On Windows PowerShell, activate with `.\.venv\Scripts\Activate.ps1` and use `Copy-Item .env.example .env` instead of `cp`.

Edit `backend/.env` using the variables provided in `.env.example`. Example local configuration values:

```dotenv
MYSQL_HOST=127.0.0.1
MYSQL_USER=your_database_user
MYSQL_PASSWORD=your_database_password
MYSQL_DATABASE=apex_ai
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.2:latest
```

Keep any other required variables from the template and replace placeholder secrets with your own values. Never commit the actual `.env` file.

Apply database migrations and start the API:

```bash
python -m alembic upgrade head
python -m uvicorn app.main:app --reload
```

Backend: http://127.0.0.1:8000

Swagger API documentation: http://127.0.0.1:8000/docs

### 5. Set up the frontend

Open a separate terminal from the repository root:

```bash
cd apex-ui
npm ci
cp .env.example .env
npm run dev
```

Check the frontend environment template and configure the API base URL to point to the running backend.

Open http://localhost:5173 (or the URL printed by Vite).

## API Modules

The backend is organized into modules for authentication, chat, conversations, documents, learning, progress, quizzes, translation, settings, users and health checks.

Use the interactive [Swagger UI](http://127.0.0.1:8000/docs) while the backend is running to inspect actual endpoint paths, request schemas and responses.

## Database Design

The application models cover users, user settings, conversations, messages, documents, document chunks, quizzes, quiz questions, quiz attempts, learning activities, study sessions and progress snapshots. Schema changes are managed through Alembic migrations.

## Testing

With the backend virtual environment activated, run from the `backend` directory:

```bash
python -m pytest
```

Some tests may require a configured test database or running Ollama instance. Use a separate test database rather than production or personal learning data.

## Privacy and Offline Operation

- Local LLM inference through Ollama reduces dependence on external AI APIs.
- MySQL stores application data locally when configured on the same machine.
- Environment files, virtual environments and generated dependencies should remain outside version control.
- AI-generated educational content should be verified against reliable study materials.

## Future Enhancements

- Improved adaptive learning recommendations.
- Expanded regional language support.
- Optimized inference for low-resource devices.
- Enhanced document retrieval and answer citations.
- Containerized deployment and automated CI testing.
- Accessibility improvements for diverse learning environments.

## Contributing

Suggestions and improvements are welcome. Open an issue to discuss a proposed change, or fork the repository and submit a pull request.

## Project Repository

[DhruvaHegde/Apex_AI](https://github.com/DhruvaHegde/Apex_AI)

---

**Apex AI — Bringing personalized AI-assisted learning closer to every learner.**
