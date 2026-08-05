# VIDYASETU-AI Quick Start Guide

**Get up and running in 10 minutes!**

## Prerequisites

✅ Windows 10+, macOS, or Linux  
✅ Python 3.10+  
✅ 20GB+ free disk space  
✅ 16GB+ RAM  

## 1. Install Ollama (3 minutes)

Download and install from https://ollama.ai

## 2. Clone & Setup (4 minutes)

```bash
# Navigate to project
cd "C:\Users\[YourName]\OneDrive\Desktop\VidyaSetuAI"

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate
# Or (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

## 3. Download Models (30-60 minutes, one-time)

```bash
# In terminal 1: Start Ollama
ollama serve

# In terminal 2: Pull models
ollama pull mistral
ollama pull deepseek-coder:6.7b-base-q4_K_M
ollama pull nomic-embed-text

# Verify
ollama list
```

## 4. Start Application (3 terminals)

### Terminal 1: Ollama (keep running)
```bash
ollama serve
```

### Terminal 2: Backend
```bash
cd backend
python main.py
# Or: uvicorn main:app --reload
```

### Terminal 3: Frontend
```bash
cd frontend
# Option A: Open directly in browser
file:///C:/Users/.../VidyaSetuAI/frontend/index.html

# Option B: Use Python server
python -m http.server 8080
# Then visit: http://localhost:8080
```

## 5. Test It! ✅

1. Browser shows VIDYASETU-AI interface
2. Status indicator shows "Connected" (green)
3. Type: "Hello!" → Should get a response
4. Type: "Write a Python function" → Different model used
5. Click 📄 Upload a sample PDF (optional)

## Configuration

Edit `.env` for settings:
```env
TEMPERATURE=0.7          # Lower = more focused, Higher = more creative
CONTEXT_MESSAGES=10      # How many previous messages to remember
MAX_TOKENS=2048          # Max response length
```

## Common Commands

```bash
# Check if models are installed
ollama list

# List running models
curl http://localhost:11434/api/tags

# Check API status
curl http://localhost:8000/health

# View backend logs
tail -f backend/main.py  # Or watch Terminal 2 output
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Connection refused" | Ensure `ollama serve` is running in Terminal 1 |
| Models won't download | Check internet connection, allow 30+ min first time |
| Out of memory | Reduce `CONTEXT_MESSAGES` or close other apps |
| Slow responses | Reduce `MAX_TOKENS` or increase `OLLAMA_NUM_THREAD` |
| Database error | Delete `database/app.db` and restart |

## Next Steps

- 📖 Read [README.md](README.md) for full documentation
- 🏗️ Review [ARCHITECTURE.md](ARCHITECTURE.md) for system design
- 🛠️ Check [SETUP.md](SETUP.md) for advanced setup
- 📚 Upload PDFs to test RAG functionality
- 🚀 Deploy to production using the guides

## Learning Resources

- **Ollama Docs**: https://ollama.ai
- **FastAPI Docs**: http://localhost:8000/api/docs (when running)
- **FAISS**: https://github.com/facebookresearch/faiss
- **Mistral Model**: https://mistral.ai
- **DeepSeek Coder**: https://github.com/deepseek-ai/deepseek-coder

---

**That's it!** You now have a full-featured, offline AI assistant running locally. Enjoy! 🎉
