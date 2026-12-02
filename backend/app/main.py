from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import health, chat, progress, users, conversations, settings, learning, documents, quizzes, translate, auth

from contextlib import asynccontextmanager
from app.services.ollama_service import OllamaService, _client

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Warm up Ollama model in background on startup
    import asyncio
    asyncio.create_task(OllamaService.warm_up())
    yield
    global _client
    if _client and not _client.is_closed:
        await _client.aclose()

app = FastAPI(title="Apex AI Backend", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api")
app.include_router(chat.router, prefix="/api")

app.include_router(progress.router, prefix='/api')
app.include_router(translate.router, prefix='/api')
app.include_router(quizzes.router, prefix='/api')
app.include_router(documents.router, prefix='/api')
app.include_router(learning.router, prefix='/api')
app.include_router(settings.router, prefix='/api')
app.include_router(conversations.router, prefix='/api')
app.include_router(users.router, prefix='/api')
app.include_router(auth.router, prefix='/api')
