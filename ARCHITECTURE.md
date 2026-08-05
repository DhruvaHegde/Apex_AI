# VIDYASETU-AI Architecture & Design

## System Overview

VIDYASETU-AI is a **three-tier, fully offline, scalable AI application** designed for local deployment on 32GB+ systems.

### Architecture Layers

```
┌─────────────────────────────────────────────────────────────────┐
│                   PRESENTATION LAYER                            │
│              Modern Web UI (HTML/CSS/Vanilla JS)                │
│  - ChatGPT-like interface                                       │
│  - Real-time message streaming                                  │
│  - Markdown rendering with syntax highlighting                 │
│  - Responsive dark theme                                       │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP/REST
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BUSINESS LOGIC LAYER                         │
│                   FastAPI Backend (Python)                      │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ Route Handlers                                          │  │
│  │  - Chat (send, retrieve)                              │  │
│  │  - Conversations (CRUD)                               │  │
│  │  - Documents (upload, index, delete)                  │  │
│  └─────────────────────────────────────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ Services                                                │  │
│  │  - ModelRouter (intelligent routing)                   │  │
│  │  - OllamaClient (LLM inference)                        │  │
│  │  - RAGService (retrieval-augmented generation)         │  │
│  │  - MemoryService (conversation management)             │  │
│  └─────────────────────────────────────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ Utilities                                               │  │
│  │  - TextCleaner (preprocessing)                         │  │
│  │  - Chunking (text segmentation for RAG)               │  │
│  │  - PromptBuilder (prompt construction)                 │  │
│  └─────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
            ┌────────────────┼────────────────┐
            │                │                │
            ▼                ▼                ▼
┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐
│  DATA LAYER      │ │  AI LAYER        │ │  STORAGE LAYER   │
│                  │ │                  │ │                  │
├──────────────────┤ ├──────────────────┤ ├──────────────────┤
│ SQLite Database  │ │ Ollama Inference │ │ FAISS Index      │
│                  │ │ Engine           │ │ (Vector DB)      │
│ - Users          │ │                  │ │                  │
│ - Conversations  │ │ Models:          │ │ Embeddings Store │
│ - Messages       │ │  1. Mistral 7B   │ │ PDF chunks       │
│ - Documents      │ │  2. DeepSeek     │ │                  │
│                  │ │     Coder 6.7B   │ │                  │
│                  │ │  3. nomic-embed  │ │                  │
│                  │ │     -text        │ │                  │
└──────────────────┘ └──────────────────┘ └──────────────────┘
```

---

## Component Architecture

### 1. Frontend Layer

**Technology**: HTML5 + CSS3 + Vanilla JavaScript (no framework)

**Key Components**:
```
index.html
├── Sidebar
│   ├── Logo & Branding
│   ├── New Chat Button
│   ├── Conversations List
│   └── Settings & Status
├── Main Chat Area
│   ├── Header with Model Info
│   ├── Messages Container
│   ├── Message Rendering (with Markdown)
│   └── Input Area
├── Modals
│   ├── Settings Modal
│   ├── PDF Upload Modal
│   └── System Status
└── Notifications
    ├── Success Messages
    ├── Error Messages
    └── Warnings

style.css
├── Dark Theme (Primary: #10a37f)
├── Responsive Layout
├── Animations & Transitions
├── Modern UI Elements
└── Accessibility Features

app.js (4000+ lines)
├── State Management (AppState object)
├── Event Listeners
├── API Communication
├── Message Handling
├── Conversation Management
├── Stream Processing
├── File Upload
├── UI Updates
└── Error Handling
```

**Features**:
- Real-time message streaming with visual feedback
- Markdown rendering with syntax highlighting
- Responsive dark theme inspired by ChatGPT
- Local state management
- Graceful error handling
- Accessibility features

### 2. Backend Layer

**Framework**: FastAPI (async Python web framework)

**Entry Point**: `backend/main.py`
```python
FastAPI app
├── Startup Events
│   ├── Database initialization
│   ├── Default user creation
│   └── Model status check
├── Middleware
│   ├── CORS (Cross-Origin Resource Sharing)
│   └── GZIP compression
├── Routers
│   ├── Chat Router (/api/chat)
│   ├── Conversations Router (/api/conversations)
│   └── Documents Router (/api/documents)
└── Exception Handlers
    ├── HTTP exceptions
    └── General exceptions
```

### 3. Data Access Layer

**Database**: SQLite with SQLAlchemy ORM

**Models**:
```python
User
├── id (PK)
├── username (unique)
├── created_at
└── Relationships: conversations

Conversation
├── id (PK)
├── user_id (FK)
├── title
├── model_used
├── created_at
├── updated_at
├── is_archived
└── Relationships: messages

Message
├── id (PK)
├── conversation_id (FK)
├── role (user/assistant)
├── content
├── tokens_used
├── model_used
├── rag_used
├── rag_sources (JSON)
└── timestamp

Document
├── id (PK)
├── filename
├── filepath
├── file_size
├── num_chunks
├── embedding_model
├── is_indexed
└── indexed_date
```

**Database Connection**:
- Connection pooling (10 connections)
- Foreign key enforcement
- Automatic connection recycling (3600s)
- Pre-ping to detect stale connections

### 4. Service Layer

#### ModelRouter Service
```python
ModelRouter
├── route(message) → (model_name, model_type)
│   ├── Calculate programming score
│   ├── Check keywords
│   ├── Detect code patterns
│   └── Return best model
├── get_system_message(model_type) → str
└── Programming keywords set (~80 keywords)
```

**Routing Logic**:
```
score = 0.4 * (keyword_matches / total_words)
      + 0.3 * detect_code_patterns(message)
      + 0.3 * detect_syntax_hints(message)

If score > 0.5: → DeepSeek Coder
Else: → Mistral
```

#### OllamaClient Service
```python
OllamaClient(base_url="http://localhost:11434")
├── generate_stream(model, prompt) → AsyncGenerator[str]
│   └── Streaming token-by-token responses
├── generate_complete(model, prompt) → Dict
│   └── Full response in one call
├── embeddings(model, text) → List[float]
│   └── Generate text embeddings
├── check_model_status(model) → bool
├── list_models() → List[Dict]
└── health_check() → bool
```

**Features**:
- Async/await for non-blocking I/O
- Connection timeout handling
- Automatic retry logic
- Response streaming support

#### RAGService Service
```python
RAGService
├── add_documents(texts) → int
│   ├── Chunk text
│   ├── Generate embeddings
│   ├── Add to FAISS
│   └── Save to disk
├── search(query) → List[Dict]
│   ├── Embed query
│   ├── Search FAISS index
│   └── Return top-k results
├── get_index_stats() → Dict
├── is_index_loaded() → bool
└── clear_index() → None
```

**RAG Pipeline**:
```
PDF Upload
    ↓
Text Extraction (pypdf)
    ↓
Text Cleaning & Normalization
    ↓
Chunking (800 words with 200 overlap)
    ↓
Embedding Generation (nomic-embed-text)
    ↓
FAISS Indexing
    ↓
Persistence to Disk
    ↓
Query Time: Search & Retrieve Top-3 Results
```

#### MemoryService Service
```python
MemoryService(db)
├── get_conversation_context(conv_id) → List[Dict]
│   └── Retrieve last N messages for context
├── save_message(conv_id, role, content, ...) → Message
├── get_conversation_summary(conv_id) → Dict
├── trim_context(context) → List[Dict]
├── build_prompt(context, system_msg) → str
├── parse_response(response) → str
└── cleanup_old_conversations(user_id) → int
```

### 5. Utility Layer

#### TextCleaner
```python
TextCleaner
├── clean_text(text) → str
│   ├── Remove extra whitespace
│   ├── Remove control characters
│   └── Normalize unicode
├── remove_header_footer(text) → str
├── normalize_text(text) → str
├── split_sentences(text) → List[str]
├── remove_duplicates(texts) → List[str]
└── extract_code_blocks(text) → Tuple
```

#### Chunking
```python
chunk_text(text, chunk_size=800, overlap=200) → List[str]
chunk_by_size(text, chunk_size) → List[str]
chunk_by_sections(text, markers) → List[str]
merge_small_chunks(chunks) → List[str]
split_long_chunks(chunks) → List[str]
estimate_tokens(text) → int
validate_chunk(chunk) → bool
```

#### PromptBuilder
```python
PromptBuilder
├── build_chat_prompt(messages, system, rag) → str
├── build_rag_prompt(query, context, system) → str
├── build_code_generation_prompt(...) → str
├── build_debug_prompt(...) → str
├── build_summarization_prompt(...) → str
├── build_translation_prompt(...) → str
├── build_qa_prompt(...) → str
└── truncate_context(messages, max_tokens) → List[Dict]
```

---

## Data Flow

### Chat Message Flow

```
1. User Types Message
   └─ Frontend: app.js receives input

2. Send Button Clicked
   └─ Verification: length, not empty, not loading

3. API Call: POST /api/chat/send
   └─ Body: {conversation_id, message, use_rag}

4. Backend Processing
   └─ Create/Load Conversation
   └─ Save User Message
   └─ Get Message Context (last 10 messages)
   └─ Route to Model (ModelRouter)
   └─ Retrieve RAG Context if enabled
   └─ Build Prompt (PromptBuilder)
   └─ Stream/Get Response (OllamaClient)
   └─ Save Assistant Message
   └─ Return Response

5. Frontend Rendering
   └─ Parse streaming response
   └─ Render markdown
   └─ Update UI
   └─ Auto-scroll
   └─ Show metadata (model, RAG used)

6. Conversation Management
   └─ Update title if new
   └─ Refresh conversation list
   └─ Persist to database
```

### PDF Upload & RAG Flow

```
1. User Clicks Upload Button
   └─ Opens Modal

2. Select/Drag-Drop PDF
   └─ Frontend stores in memory

3. Click Upload
   └─ POST /api/documents/upload
   └─ Body: FormData with file

4. Backend Processing
   └─ Validate file (PDF only)
   └─ Extract text (pypdf.PdfReader)
   └─ Clean text (TextCleaner)
   └─ Chunk text (Chunking)
   └─ Generate embeddings (OllamaClient.embeddings)
   └─ Add to FAISS index (RAGService)
   └─ Save document to database
   └─ Persist FAISS to disk

5. Future Query Processing
   └─ When user sends message
   └─ Generate query embedding
   └─ Search FAISS (L2 distance)
   └─ Retrieve top-3 chunks
   └─ Inject into prompt
   └─ Response includes RAG sources
```

---

## Configuration Management

**File**: `config.py` (centralized configuration)

```python
# Paths
DATABASE_URL = sqlite:///./database/app.db
FAISS_INDEX_DIR = ./knowledge_base/faiss_index
PDF_STORAGE_DIR = ./knowledge_base/pdfs

# Ollama
OLLAMA_BASE_URL = http://localhost:11434
GENERAL_MODEL = mistral
CODING_MODEL = deepseek-coder:6.7b-base-q4_K_M
EMBEDDING_MODEL = nomic-embed-text

# Model Parameters
TEMPERATURE = 0.7
TOP_P = 0.9
TOP_K = 40
MAX_TOKENS = 2048
CONTEXT_WINDOW = 4096

# RAG
RAG_ENABLED = true
CHUNK_SIZE = 800
CHUNK_OVERLAP = 200
TOP_K_RETRIEVAL = 3
SIMILARITY_THRESHOLD = 0.5

# Memory
CONTEXT_MESSAGES = 10
MAX_CONVERSATION_MESSAGES = 1000

# Programming Keywords for routing
PROGRAMMING_KEYWORDS = {...80 keywords...}

# Features
ENABLE_STREAMING = true
ENABLE_PDF_UPLOAD = true
ENABLE_CONVERSATION_HISTORY = true
```

---

## Scalability Considerations

### Vertical Scaling (More Resources)
- Increase `OLLAMA_NUM_THREAD` to use more CPU cores
- Set `OLLAMA_NUM_GPU > 0` if GPU is available
- Increase `SQLALCHEMY_POOL_SIZE` for more concurrent users

### Horizontal Scaling (Multiple Machines)
- Use shared SQLite database (SQLAlchemy can use PostgreSQL)
- Share FAISS index via network filesystem
- Use load balancer for backend instances

### Performance Optimization
- Reduce `CONTEXT_MESSAGES` for faster responses
- Use smaller quantized models (Q4 instead of Q8)
- Implement caching for embeddings
- Use connection pooling (already implemented)

---

## Security Architecture

### Data Security
- ✅ All data stored locally
- ✅ No external API calls
- ✅ SQLite with foreign key constraints
- ✅ File access restricted to app directory

### API Security
- ✅ Input validation (Pydantic schemas)
- ✅ Error handling without sensitive info exposure
- ✅ CORS restricted in config
- ✅ No authentication in local mode (add for production)

### Production Security Recommendations
- [ ] Add JWT authentication
- [ ] Implement rate limiting
- [ ] Use HTTPS/SSL
- [ ] Enable CORS restrictions
- [ ] Add API key management
- [ ] Implement request signing
- [ ] Add audit logging

---

## Error Handling Strategy

### Frontend
- Try-catch for API calls
- User-friendly error messages
- Notification system (success/error/warning)
- Graceful degradation

### Backend
- Exception handlers for HTTP errors
- Database rollback on errors
- Logging all errors with context
- Detailed error responses for debugging

### Ollama Integration
- Health checks before inference
- Timeout handling
- Retry logic with exponential backoff
- Fallback responses

---

## Testing Strategy

### Unit Tests
```python
# Test model routing
assert ModelRouter.route("write python code") == ("deepseek", "coding")
assert ModelRouter.route("what is AI?") == ("mistral", "general")

# Test text cleaning
assert clean_text("hello   world") == "hello world"
```

### Integration Tests
```python
# Test chat flow
# 1. Create conversation
# 2. Send message
# 3. Verify response
# 4. Check database
# 5. Clean up
```

### Load Testing
```bash
# Simulate multiple concurrent users
# Monitor: CPU, RAM, Response time
# Target: Handle 5+ concurrent users on 32GB system
```

---

## Performance Metrics

### Expected Performance (32GB RAM, 8 cores)

| Metric | Value |
|--------|-------|
| First message latency | 2-5 seconds |
| Streaming response start | 1-2 seconds |
| Tokens per second | 10-20 tokens/sec |
| Concurrent conversations | 5-10 |
| Database query time | <100ms |
| RAG search time | 100-500ms |
| Embedding generation | 50-200ms |

### Memory Usage

| Component | Memory |
|-----------|--------|
| Mistral 7B (Q8) | 6-8 GB |
| DeepSeek Coder (Q4) | 4-6 GB |
| Embeddings + App | 2-3 GB |
| FAISS Index | Variable (1-5 GB) |
| Buffers/Overhead | 2-3 GB |
| **Total** | **~18-25 GB** |

---

## Deployment Recommendations

### Development
- Run all services locally
- Use file-based database
- Enable debug logging
- Auto-reload on changes

### Staging
- Use gunicorn with 4 workers
- Enable monitoring
- Database backups daily
- Load testing

### Production
- Use gunicorn with 4-8 workers
- Reverse proxy (Nginx)
- Systemd service management
- SSL/TLS encryption
- Regular backups (3x daily)
- Monitoring & alerting

---

## Future Architecture Improvements

- [ ] Multi-user support with authentication
- [ ] Distributed model serving (multiple Ollama instances)
- [ ] Caching layer (Redis) for embeddings
- [ ] Microservices architecture for scaling
- [ ] GraphQL API for flexible queries
- [ ] WebSocket support for real-time sync
- [ ] Message compression for large conversations
- [ ] Model quantization pipeline
- [ ] Custom model fine-tuning UI
- [ ] Advanced analytics dashboard

---

**Architecture Version**: 1.0  
**Last Updated**: December 2024  
**Status**: Production Ready ✅
