# VIDYASETU-AI
<img width="1600" height="899" alt="WhatsApp Image 2026-08-15 at 3 18 55 PM" src="https://github.com/user-attachments/assets/69e1fb5a-1e2a-424a-82bc-ab05cd02d649" />

**A fully offline, production-ready ChatGPT-like AI assistant that runs entirely on your local machine.**

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Python](https://img.shields.io/badge/python-3.10+-green)
![License](https://img.shields.io/badge/license-MIT-green)

## 🎯 Overview

**VIDYASETU-AI** is an enterprise-grade, fully offline AI application designed for developers and knowledge workers. It combines the power of multiple AI models with a modern, ChatGPT-like interface—all running locally on your machine.

### Key Features

- ✅ **100% Offline** - No cloud APIs, no data leaving your machine
- ✅ **Intelligent Model Routing** -- Automatically switches between general knowledge and coding models
- ✅ **Streaming Responses** - Real-time token-by-token response streaming
- ✅ **Chat Memory** - Persistent conversation history with SQLite
- ✅ **RAG Support** - Upload PDFs to enhance responses with your own knowledge base
- ✅ **Modern UI** - ChatGPT-inspired dark theme interface
- ✅ **Production-Ready** - Async FastAPI, connection pooling, error handling
- ✅ **32GB RAM Optimized** - Quantized models, efficient memory management
- ✅ **Extensible** - Modular architecture for easy customization

---

## 🚀 Quick Start

### Prerequisites

- **OS**: Windows 10+, macOS, or Linux
- **RAM**: Minimum 16GB (32GB recommended)
- **Python**: 3.10 or higher
- **Ollama**: https://ollama.ai (for local LLM inference)

### Installation (5 minutes)

#### Step 1: Clone and Setup Directory

```bash
cd C:\Users\[YourUsername]\OneDrive\Desktop\VidyaSetuAI
```

#### Step 2: Install Ollama

Download from https://ollama.ai and follow installation instructions for your OS.

#### Step 3: Install Dependencies

Create a Python virtual environment:

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install Python packages
pip install -r requirements.txt
```

#### Step 4: Pull Required Models

In a new terminal or after installing Ollama:

```bash
# General knowledge model
ollama pull mistral

# Coding specialist model
ollama pull deepseek-coder:6.7b-base-q4_K_M

# Embedding model for RAG
ollama pull nomic-embed-text
```

**Note**: First-time pulls may take 5-10 minutes depending on internet speed. These are one-time operations.

#### Step 5: Start Ollama Service

```bash
ollama serve
```

Keep this terminal running. Ollama will listen on http://localhost:11434

#### Step 6: Start the Backend Server

In another terminal (with venv activated):

```bash
cd backend
python main.py
```

Or using uvicorn directly:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

You should see:

```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     VIDYASETU-AI STARTUP
```

#### Step 7: Open the Frontend

Open your web browser and navigate to:

```
file:///C:/Users/[YourUsername]/OneDrive/Desktop/VidyaSetuAI/frontend/index.html
```

Or simply open the file directly from your file manager.

---

## 📖 Usage Guide

### Basic Chat

1. Type your message in the input box
2. Press Enter or click Send
3. Watch as the AI streams responses in real-time

### Model Routing

The system automatically routes your query to the best model:

- **General Model (Mistral)**: General knowledge, questions, explanations
- **Coding Model (DeepSeek)**: Code generation, debugging, technical explanations

Example queries that trigger coding mode:
- "How do I write a Python function?"
- "Debug this JavaScript code"
- "Write a SQL query to..."

### Knowledge Base (RAG)

Enhance the AI with your own documents:

1. Click the **📄** button in the header
2. Select or drag-and-drop a PDF file
3. Wait for indexing to complete
4. The AI will now reference your PDF in responses

Toggle knowledge base usage with the **"Use Knowledge Base"** checkbox.

### Conversation Management

- **New Chat**: Click the **+ New Chat** button to start a fresh conversation
- **Switch Conversations**: Click any conversation in the left sidebar
- **Delete**: Click the **🗑️** button to delete the current conversation
- **Settings**: Click **⚙️** to view system status and preferences

---

## ⚙️ Configuration

Edit `.env` file to customize settings:

### Model Configuration

```env
GENERAL_MODEL=mistral
CODING_MODEL=deepseek-coder:6.7b-base-q4_K_M
EMBEDDING_MODEL=nomic-embed-text
```

### LLM Parameters

```env
TEMPERATURE=0.7              # Lower = more deterministic, Higher = more creative
TOP_P=0.9                    # Nucleus sampling for diversity
MAX_TOKENS=2048              # Max response length
CONTEXT_WINDOW=4096          # Context size for models
```

### RAG Settings

```env
RAG_ENABLED=true
CHUNK_SIZE=800               # Size of text chunks
TOP_K_RETRIEVAL=3            # Number of chunks to retrieve
SIMILARITY_THRESHOLD=0.5     # Match quality threshold
```

### Performance (32GB RAM)

```env
OLLAMA_NUM_THREAD=8          # Increase for more CPU cores
OLLAMA_NUM_GPU=0             # Change to > 0 if you have GPU
CONTEXT_MESSAGES=10          # Recent messages for context
```

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────┐
│     Frontend (HTML/CSS/JS)          │
│   ChatGPT-like Modern Dashboard     │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│     FastAPI Backend (Python)        │
│  - Chat Router                      │
│  - Conversation Manager             │
│  - Document Upload Handler          │
└──────┬──────────────────┬───────────┘
       │                  │
       ▼                  ▼
┌─────────────────┐  ┌────────────────┐
│  Model Router   │  │  Memory Service│
│  (Intelligent   │  │  (Chat History)│
│   Routing)      │  │  (SQLite DB)   │
└────────┬────────┘  └────────────────┘
         │
    ┌────┴─────────────────────┐
    │                          │
    ▼                          ▼
┌──────────────┐       ┌──────────────┐
│  Ollama      │       │  RAG Service │
│  (LLM Inf.)  │       │  (FAISS)     │
└──────────────┘       └──────────────┘
    │                          │
    ├─ Mistral 7B          ├─ Embeddings
    ├─ DeepSeek Coder      └─ PDF Index
    └─ nomic-embed-text
```

### Data Flow

1. **User Message** → Frontend sends to Backend
2. **Model Router** → Determines best model based on keywords
3. **Memory Service** → Retrieves conversation context
4. **RAG Service** → Optional: Retrieves relevant documents
5. **Ollama** → Streams response token-by-token
6. **Frontend** → Renders markdown and displays response

---

## 📊 Performance Optimization (32GB RAM)

### Memory Usage

- **Mistral 7B (Q8)**: ~6-8 GB
- **DeepSeek Coder (Q4)**: ~4-6 GB
- **Embeddings**: ~1-2 GB
- **FAISS Index**: Scales with documents
- **Buffer/Overhead**: ~2-3 GB

**Total**: ~15-20 GB for optimal performance

### Optimization Tips

1. **Adjust Thread Count**
   ```env
   OLLAMA_NUM_THREAD=8  # Match your CPU cores
   ```

2. **Use GPU if Available**
   ```env
   OLLAMA_NUM_GPU=8  # Or your GPU VRAM in GB
   ```

3. **Optimize Context Size**
   ```env
   CONTEXT_MESSAGES=5   # Reduce for faster responses
   ```

4. **Limit Concurrent Requests**
   ```env
   MAX_WORKERS=2  # Reduce for slower systems
   ```

---

## 🔌 API Endpoints

### Chat
- `POST /api/chat/send` - Send message and get response (streaming)
- `GET /api/chat/conversations/{id}/messages` - Get conversation messages
- `GET /api/chat/models` - Get available models

### Conversations
- `GET /api/conversations` - List conversations
- `POST /api/conversations` - Create new conversation
- `GET /api/conversations/{id}` - Get conversation details
- `PUT /api/conversations/{id}` - Update conversation
- `DELETE /api/conversations/{id}` - Delete conversation
- `POST /api/conversations/{id}/archive` - Archive conversation

### Documents (RAG)
- `POST /api/documents/upload` - Upload PDF
- `GET /api/documents` - List documents
- `GET /api/documents/stats` - Get RAG statistics
- `DELETE /api/documents/{id}` - Delete document
- `POST /api/documents/rebuild-index` - Rebuild RAG index

---

## 🐛 Troubleshooting

### "Connection refused" error

**Issue**: Backend server not running or Ollama not available

**Solution**:
```bash
# 1. Check Ollama is running
ollama serve

# 2. In new terminal, check connection
ollama list

# 3. Start backend
python backend/main.py
```

### Models not loading

**Issue**: Models not pulled in Ollama

**Solution**:
```bash
# Pull models
ollama pull mistral
ollama pull deepseek-coder:6.7b-base-q4_K_M
ollama pull nomic-embed-text

# Verify installation
ollama list
```

### Slow responses

**Issue**: Models loading slowly or insufficient RAM

**Solution**:
1. Check available RAM: `systeminfo | find "Total Physical Memory"` (Windows)
2. Close unnecessary applications
3. Reduce `CONTEXT_MESSAGES` in `.env`
4. Try quantized versions of models

### PDF upload not working

**Issue**: pypdf not installed or files too large

**Solution**:
```bash
pip install pypdf

# Try smaller PDFs first
# Large PDFs (>50MB) may cause memory issues
```

### CORS/Hosting issues

**Solution**: The frontend must be accessed as a file (`file://`) not via HTTP initially.

For production hosting on a web server, uncomment CORS settings in `.env`

---

## 📦 Deployment

### Local Development

```bash
# Terminal 1: Ollama
ollama serve

# Terminal 2: Backend
cd backend
python main.py

# Terminal 3: Frontend (using Python simple server)
cd frontend
python -m http.server 8080
# Visit http://localhost:8080
```

### Production Server

1. **Use Gunicorn for Production**
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:8000 backend.main:app
```

2. **Reverse Proxy with Nginx**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        root /path/to/frontend;
        try_files $uri $uri/ =404;
    }
    
    location /api/ {
        proxy_pass http://localhost:8000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

3. **Systemd Service (Linux)**
Create `/etc/systemd/system/vidyasetu.service`:
```ini
[Unit]
Description=VIDYASETU-AI Service
After=network.target

[Service]
Type=simple
User=vidyasetu
WorkingDirectory=/opt/vidyasetu
Environment="PATH=/opt/vidyasetu/venv/bin"
ExecStart=/opt/vidyasetu/venv/bin/python main.py
Restart=always

[Install]
WantedBy=multi-user.target
```

---

## 📚 Project Structure

```
vidyasetu_ai/
├── backend/
│   ├── main.py                 # FastAPI application entry point
│   ├── config.py               # Configuration settings
│   ├── database.py             # Database setup
│   ├── models.py               # SQLAlchemy models
│   ├── schemas.py              # Pydantic schemas
│   ├── routers/
│   │   ├── chat.py             # Chat endpoints
│   │   ├── conversations.py    # Conversation management
│   │   └── documents.py        # PDF upload and RAG
│   ├── services/
│   │   ├── model_router.py     # Intelligent model routing
│   │   ├── ollama_client.py    # Ollama API client
│   │   ├── rag_service.py      # RAG with FAISS
│   │   └── memory_service.py   # Conversation memory
│   └── utils/
│       ├── text_cleaner.py     # Text preprocessing
│       ├── chunking.py         # Text chunking for RAG
│       └── prompt_builder.py   # Prompt construction
├── frontend/
│   ├── index.html              # Main UI
│   ├── style.css               # Modern dark theme
│   └── app.js                  # Frontend logic
├── knowledge_base/
│   ├── pdfs/                   # Uploaded PDFs
│   └── faiss_index/            # FAISS indices
├── database/
│   └── app.db                  # SQLite database
├── requirements.txt            # Python dependencies
├── .env                        # Configuration file
└── README.md                   # This file
```

---

## 🔐 Security Considerations

- **No Data Leaves Machine**: All processing happens locally
- **No API Keys**: Completely offline operation
- **SQLite Database**: Local file-based storage
- **File Access**: PDFs stored in `knowledge_base/pdfs/`

### For Production

1. **Enable HTTPS**: Use SSL certificates
2. **Firewall**: Run only on trusted networks
3. **Authentication**: Implement user authentication
4. **Rate Limiting**: Add to FastAPI
5. **CORS**: Restrict origins in production

---

## 🤝 Contributing

This is a production system. For improvements:

1. Test thoroughly on 32GB+ RAM systems
2. Follow Python best practices
3. Add error handling for edge cases
4. Document API changes

---

## 📝 License

VIDYASETU-AI is released under the MIT License.

---

## 📞 Support

- **Documentation**: See this README
- **Issues**: Check troubleshooting section
- **Models**: See Ollama documentation at https://ollama.ai

---

## 🎓 Model Information

### Mistral 7B
- **Purpose**: General knowledge, conversation
- **Size**: ~4GB (Q4), ~8GB (Q8)
- **Speed**: Fast responses
- **Accuracy**: Excellent for general tasks

### DeepSeek Coder 6.7B  
- **Purpose**: Code generation, debugging
- **Size**: ~4GB (Q4)
- **Speed**: Slower but more accurate for code
- **Accuracy**: State-of-the-art for code tasks

### nomic-embed-text
- **Purpose**: Text embedding for RAG
- **Size**: ~270MB
- **Dimension**: 384-dimensional vectors
- **Speed**: Very fast embedding generation

---

## 🎯 Future Enhancements

Potential additions for future versions:

- [ ] Local speech-to-text UI
- [ ] Multi-user support with authentication
- [ ] Model fine-tuning interface
- [ ] Advanced analytics dashboard
- [ ] Conversation search and export
- [ ] Custom model integration
- [ ] Electron/PyQt native wrapper
- [ ] Voice output synthesis

---

## ⭐ If You Find This Useful

Please star this repository! Your support helps improve VIDYASETU-AI.

---

**Last Updated**: December 2024  
**Version**: 1.0.0  
**Status**: Production Ready ✅
