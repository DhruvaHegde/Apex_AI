# VIDYASETU-AI PRO - Deployment Guide

## Prerequisites

- **Python**: 3.10 or higher
- **Ollama**: Latest version (https://ollama.ai)
- **RAM**: Minimum 32GB recommended
- **Storage**: 50GB+ for models

## Installation Steps

### 1. Install Ollama

Download and install from: https://ollama.ai

### 2. Clone/Setup Project

```bash
cd VidyaSetuAI
```

### 3. Create Virtual Environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Download LLM Models via Ollama

Before starting the app, download the models:

```bash
# General reasoning model
ollama pull mistral

# Alternative general models
ollama pull llama2
ollama pull neural-chat

# Coding model
ollama pull deepseek-coder:6.7b

# Embedding model
ollama pull all-miniml-l6-v2
```

**Note**: First download takes 10-30 minutes depending on internet speed and model size.

### 6. Run Ollama Server

In a separate terminal:

```bash
ollama serve
```

You should see:
```
2024/01/XX 12:00:00 "POST /api/generate HTTP/1.1" 200 1234
```

### 7. Start VIDYASETU-AI Backend

```bash
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

The API will be available at: http://127.0.0.1:8000

### 8. Access the Application

- **Main App**: http://127.0.0.1:8000/index.html
- **API Docs**: http://127.0.0.1:8000/docs
- **Alternative Docs**: http://127.0.0.1:8000/redoc
- **Login Page**: http://127.0.0.1:8000/pages/login.html
- **Signup Page**: http://127.0.0.1:8000/pages/signup.html

## Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Database
DATABASE_URL=sqlite:///./database/vidyasetu.db

# Security
SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
REFRESH_TOKEN_EXPIRE_DAYS=7

# Ollama
OLLAMA_BASE_URL=http://localhost:11434

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# File Paths
PDF_UPLOAD_PATH=./knowledge_base/pdfs
FAISS_INDEX_PATH=./knowledge_base/faiss_index

# Logging
LOG_LEVEL=INFO
LOG_FILE=./logs/app.log
```

## First Run Checklist

- [ ] Python 3.10+ installed
- [ ] Ollama installed and running
- [ ] Virtual environment activated
- [ ] Dependencies installed (`pip install -r requirements.txt`)
- [ ] LLM models downloaded via Ollama
- [ ] `ollama serve` running in separate terminal
- [ ] Backend started with `uvicorn`
- [ ] Can access http://127.0.0.1:8000/docs

## Troubleshooting

### Ollama Connection Failed

**Problem**: "Cannot connect to Ollama at http://localhost:11434"

**Solution**:
1. Ensure Ollama is running: `ollama serve`
2. Check Ollama is accessible: `curl http://localhost:11434/api/tags`
3. Restart Ollama service

### Model Not Found

**Problem**: "Model 'mistral' not found"

**Solution**:
```bash
ollama pull mistral
ollama list  # Verify it was downloaded
```

### Out of Memory

**Problem**: "CUDA out of memory" or "Not enough RAM"

**Solution**:
- Close other applications
- Use smaller models (mistral instead of llama2)
- Reduce max context length in config.py

### Database Locked

**Problem**: "database is locked"

**Solution**:
```bash
# Delete and recreate database
rm database/vidyasetu.db
# Restart the app - database will be recreated
```

## Performance Optimization

For 32GB RAM systems:

1. **Model Selection**: Use Mistral 7B (most efficient)
2. **Context Window**: Keep at 4096 tokens
3. **Cache**: FAISS index is cached in memory
4. **Async**: All endpoints are async for concurrency

## Deployment for Production

For production deployment:

1. Install PostgreSQL instead of SQLite
2. Update DATABASE_URL: `postgresql://user:password@host/db`
3. Set SECRET_KEY to random 32+ character string
4. Use a proper ASGI server (gunicorn + uvicorn)
5. Deploy behind Nginx/Apache
6. Enable HTTPS/SSL
7. Use environment variables for secrets

### Docker Deployment

Create `Dockerfile`:

```dockerfile
FROM python:3.10
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:

```bash
docker build -t vidyasetu-ai .
docker run -p 8000:8000 -e OLLAMA_BASE_URL=http://host.docker.internal:11434 vidyasetu-ai
```

## Support

For issues or questions, refer to the documentation in the `/docs` folder.
