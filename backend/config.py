"""
VIDYASETU-AI Configuration Module
Production-Ready Settings for 32GB RAM Laptop
"""

import os
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# ==================== PATHS ====================
BASE_DIR = Path(__file__).resolve().parent.parent
BACKEND_DIR = BASE_DIR / "backend"
DATABASE_DIR = BASE_DIR / "database"
KNOWLEDGE_BASE_DIR = BASE_DIR / "knowledge_base"
FAISS_INDEX_DIR = KNOWLEDGE_BASE_DIR / "faiss_index"
PDF_STORAGE_DIR = KNOWLEDGE_BASE_DIR / "pdfs"

# Create directories if they don't exist
DATABASE_DIR.mkdir(exist_ok=True)
FAISS_INDEX_DIR.mkdir(exist_ok=True)
PDF_STORAGE_DIR.mkdir(exist_ok=True)

# ==================== DATABASE ====================
DATABASE_URL = f"sqlite:///{DATABASE_DIR / 'app.db'}"
SQLALCHEMY_TRACK_MODIFICATIONS = False
SQLALCHEMY_ECHO = False

# ==================== OLLAMA ====================
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
GENERAL_MODEL = os.getenv("GENERAL_MODEL", "mistral")
CODING_MODEL = os.getenv("CODING_MODEL", "deepseek-coder:6.7b-base-q4_K_M")
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "nomic-embed-text")

# Model inference settings for 32GB RAM
OLLAMA_TIMEOUT = 300  # 5 minutes for model inference
OLLAMA_NUM_THREAD = os.getenv("OLLAMA_NUM_THREAD", 8)
OLLAMA_NUM_GPU = int(os.getenv("OLLAMA_NUM_GPU", 0))  # 0 for CPU mode

# ==================== LLM PARAMETERS ====================
TEMPERATURE = float(os.getenv("TEMPERATURE", 0.7))
TOP_P = float(os.getenv("TOP_P", 0.9))
TOP_K = int(os.getenv("TOP_K", 40))
MAX_TOKENS = int(os.getenv("MAX_TOKENS", 2048))
CONTEXT_WINDOW = int(os.getenv("CONTEXT_WINDOW", 4096))

# ==================== RAG CONFIGURATION ====================
RAG_ENABLED = os.getenv("RAG_ENABLED", "true").lower() == "true"
CHUNK_SIZE = int(os.getenv("CHUNK_SIZE", 800))
CHUNK_OVERLAP = int(os.getenv("CHUNK_OVERLAP", 200))
TOP_K_RETRIEVAL = int(os.getenv("TOP_K_RETRIEVAL", 3))
SIMILARITY_THRESHOLD = float(os.getenv("SIMILARITY_THRESHOLD", 0.5))
EMBEDDING_DIMENSION = int(os.getenv("EMBEDDING_DIMENSION", 384))  # nomic-embed-text dimension

# ==================== CHAT MEMORY ====================
CONTEXT_MESSAGES = int(os.getenv("CONTEXT_MESSAGES", 10))  # Last N messages for context
MAX_CONVERSATION_MESSAGES = int(os.getenv("MAX_CONVERSATION_MESSAGES", 1000))

# ==================== MODEL ROUTING ====================
PROGRAMMING_KEYWORDS = {
    "python", "java", "javascript", "c++", "csharp", "go", "rust", "php",
    "code", "function", "class", "loop", "if", "for", "while", "def",
    "import", "export", "return", "async", "await", "promise",
    "algorithm", "array", "database", "api", "sql", "html", "css",
    "react", "vue", "angular", "node", "express", "django", "flask",
    "mongodb", "postgresql", "mysql", "redis", "docker", "kubernetes",
    "git", "github", "gitlab", "bitbucket", "lambda", "constructor",
    "decorator", "middleware", "endpoint", "request", "response",
    "debug", "bug", "error", "exception", "throw", "try", "catch",
    "test", "unit", "integration", "mock", "stub", "fixture",
    "refactor", "optimize", "performance", "memory", "cpu",
    "regex", "json", "xml", "yaml", "csv", "parser",
    "validation", "authentication", "authorization", "oauth", "jwt",
    "ui", "ux", "frontend", "backend", "fullstack", "webserver",
    "html", "bootstrap", "tailwind", "sass", "webpack", "vite"
}

# ==================== API ====================
API_TITLE = "VIDYASETU-AI"
API_DESCRIPTION = "Production-Ready Offline AI Assistant"
API_VERSION = "1.0.0"
CORS_ORIGINS = ["*"]  # Restrict in production
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_METHODS = ["*"]
CORS_ALLOW_HEADERS = ["*"]

# ==================== LOGGING ====================
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
LOG_FORMAT = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"

# ==================== PERFORMANCE ====================
# For 32GB RAM optimization
MAX_WORKERS = int(os.getenv("MAX_WORKERS", 4))
QUEUE_SIZE = int(os.getenv("QUEUE_SIZE", 100))
KEEPALIVE_TIMEOUT = int(os.getenv("KEEPALIVE_TIMEOUT", 5))

# Connection pool settings
SQLALCHEMY_POOL_SIZE = 10
SQLALCHEMY_POOL_RECYCLE = 3600
SQLALCHEMY_POOL_PRE_PING = True

# ==================== FEATURE FLAGS ====================
ENABLE_PDF_UPLOAD = os.getenv("ENABLE_PDF_UPLOAD", "true").lower() == "true"
ENABLE_STREAMING = os.getenv("ENABLE_STREAMING", "true").lower() == "true"
ENABLE_CONVERSATION_HISTORY = os.getenv("ENABLE_CONVERSATION_HISTORY", "true").lower() == "true"
DEBUG_MODE = os.getenv("DEBUG_MODE", "false").lower() == "true"
