# TROUBLESHOOTING GUIDE

## Complete Solutions for Common Issues

---

## 🆘 STARTUP ISSUES

### Issue: "Python not found" or "Python is not installed"

**Error Message**:
```
'python' is not recognized as an internal or external command
```

**Solution**:
1. Install Python 3.10+ from https://www.python.org
2. **Make sure to check "Add Python to PATH"** during installation
3. Restart your terminal
4. Verify: `python --version` should show 3.x.x

**Alternative**:
- If still not working, use full path to python installer
- Reinstall and specifically select "Add Python to PATH"

---

### Issue: "Virtual environment creation failed"

**Error Message**:
```
Error: Command '['c:\\...\\python.exe', '-m', 'venv', 'venv']' returned non-zero exit status 1
```

**Solution**:
1. Delete the `venv` folder if it exists: `rmdir /s venv` (Windows) or `rm -rf venv` (Unix)
2. Try creating it manually:
   ```bash
   python -m venv venv
   ```
3. If still fails, your Python installation might be corrupted:
   - Uninstall Python completely
   - Delete all Python folders from AppData/Program Files
   - Reinstall Python 3.10+

---

### Issue: "Pip Failed to Install Requirements"

**Error Message**:
```
ERROR: Could not find a version that satisfies the requirement...
```

**Solution**:
1. Upgrade pip first: `pip install --upgrade pip`
2. Install dependencies again: `pip install -r requirements.txt`
3. If still failing, install package by package to find problem package:
   ```bash
   pip install fastapi
   pip install uvicorn
   pip install sqlalchemy
   # ... etc
   ```
4. If a specific package fails (like faiss-cpu):
   - Check your Python version matches (3.10+)
   - Try: `pip install --upgrade wheel setuptools`
   - Try alternate: `pip install faiss-gpu` (if you have NVIDIA GPU)

---

### Issue: "Ollama Not Found" Warning

**Error Message**:
```
WARNING: Ollama is not installed or not in PATH
```

**Solution**:
1. Download Ollama: https://ollama.ai
2. Install it (Windows installer should auto-add to PATH)
3. Restart your computer
4. Verify: `ollama --version` in new terminal
5. If still not found (especially on macOS):
   - Add to PATH manually
   - macOS: `export PATH=$PATH:/usr/local/bin:`

---

### Issue: "Start.bat Returns Error Code"

**Error Message**:
```
Press any key to continue...
[command returned error code 1]
```

**Solution**:
Follow the error message carefully - scroll up to see actual error, then look for its solution in this guide. Common causes:
- Python not installed
- Pip can't download packages (internet issue)
- Virtual environment creation failed

---

## 🔗 CONNECTION ISSUES

### Issue: "Cannot Connect to Ollama"

**Error Message**:
```
HTTPConnectionPool: Max retries exceeded
ConnectionError: Failed to establish a new connection
```

**Solution**:
1. **Start Ollama first** - Very important!
   ```bash
   ollama serve
   ```
   You should see: `Listening on 127.0.0.1:11434`

2. Keep Ollama running in a separate terminal

3. Verify connection manually:
   ```bash
   curl http://localhost:11434/api/tags
   ```
   Should return list of models in JSON

4. If `curl` command fails:
   - Ollama isn't running
   - Ollama crashed (check terminal)
   - Port 11434 is blocked by firewall

**Firewall Solution** (if applicable):
- Allow port 11434 through Windows Firewall
- Or on command line:
  ```powershell
  netsh advfirewall firewall add rule name="Ollama" dir=in action=allow protocol=tcp localport=11434
  ```

---

### Issue: "API Server Not Responding"

**Error Message**:
```
ERR_CONNECTION_REFUSED
localhost:8000 refused to connect
```

**Solution**:
1. Check if backend is running:
   - You should see `Uvicorn running on` message
   - If not, run: `python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000`

2. Check port 8000 isn't already in use:
   ```bash
   Windows: netstat -ano | findstr :8000
   Unix: lsof -i :8000
   ```
   If something is using port 8000, kill it or use different port:
   ```bash
   python -m uvicorn backend.main:app --port 9000
   # Then visit: http://localhost:9000/index.html
   ```

3. Check terminal for error messages
   - Read the full error and search below

4. Restart backend:
   - Stop (Ctrl+C)
   - Wait 5 seconds
   - Start again

---

## 📦 MODEL ISSUES

### Issue: "Model Not Found"

**Error Message**:
```
Model [model_name] not found. Available models: []
```

**Solution**:
1. Download the model:
   ```bash
   ollama pull mistral
   ollama pull deepseek-coder:6.7b
   ```

2. List downloaded models:
   ```bash
   ollama list
   ```

3. Verify model is downloading (watch output):
   - Should see: `pulling manifest`
   - Should see: `downloading` with progress
   - Takes 5-20 minutes depending on size

4. Check disk space - models are large:
   - Mistral: ~4GB
   - DeepSeek-Coder: ~4GB
   - LLaMA: ~5GB
   - Keep 50GB free

---

### Issue: "Model Took Too Long to Load"

**Error Message**:
```
504 Gateway Timeout
```

**Solution**:
1. First response is slow (5-10 seconds) while model loads
2. Subsequent responses faster (2-5 seconds)
3. If consistently timing out:
   - Check RAM availability
   - Close other applications
   - Try smaller model (Mistral instead of LLaMA)

4. Increase timeout in `backend/config.py`:
   ```python
   MODEL_REQUEST_TIMEOUT = 600  # seconds, was 300
   ```

---

### Issue: "Out of Memory - Model Won't Load"

**Error Message**:
```
RuntimeError: CUDA out of memory
# or
Could not load model
```

**Solution**:
1. Check available RAM:
   - Windows: Task Manager → Performance
   - Unix: `free -h`

2. Close other applications (browsers, IDEs, etc.)

3. Use smaller model:
   - Mistral is smallest (~4GB)
   - Avoid LLaMA if <20GB RAM

4. Reduce context window in `backend/config.py`:
   ```python
   MAX_CONTEXT_WINDOW = 2048  # was 4096
   ```

5. Enable CPU-only mode:
   ```bash
   ollama set CUDA_VISIBLE_DEVICES=""
   ollama serve
   ```

---

## 💾 DATABASE ISSUES

### Issue: "Database is Locked"

**Error Message**:
```
sqlite3.OperationalError: database is locked
```

**Solution**:
1. Stop backend: `Ctrl+C`
2. Wait 5 seconds
3. Delete database file:
   ```bash
   rm database/vidyasetu.db
   ```
   Database will be recreated on next start
4. Restart backend:
   ```bash
   python -m uvicorn backend.main:app --reload
   ```

**Note**: You'll lose chat history but not documents (they're stored separately)

---

### Issue: "Cannot Create Database File"

**Error Message**:
```
sqlite3.OperationalError: unable to open database file
```

**Solution**:
1. Create database folder manually:
   ```bash
   mkdir database
   ```

2. Ensure write permissions:
   - Look at folder properties
   - Make sure you can write files here
   - On some systems, may need to change permissions

3. Check disk space:
   - Database needs at least 10MB
   - Run: `dir` (Windows) or `df -h` (Unix)

4. Try absolute path if relative fails:
   - Edit `backend/config.py`
   - Change DATABASE_URL to absolute path

---

### Issue: "Authentication Error - Wrong Database Schema"

**Error Message**:
```
no such table: user
# or
no such column: ...
```

**Solution**:
1. Database is corrupted or old
2. Delete it: `rm database/vidyasetu.db`
3. Backend will auto-create with correct schema
4. You'll need to create new account

---

## 🔒 AUTHENTICATION ISSUES

### Issue: "Invalid Credentials" or "Unauthorized"

**Error Message**:
```
{"detail": "Invalid credentials"}
```

**Solution**:
1. Make sure you're typing credentials correctly
   - Check CAPS LOCK
   - Verify email is correct
   
2. Create new account:
   - Click "Sign Up"
   - Use valid email/password
   - Password must be 8+ characters

3. Check token storage:
   - Open browser DevTools (F12)
   - Go to Application → LocalStorage
   - Look for token
   - If missing, login again

4. Clear browser data:
   - Ctrl+Shift+Delete (or Cmd+Shift+Delete on Mac)
   - Clear all data
   - Try login again

---

### Issue: "OTP Code Not Working"

**Error Message**:
```
Invalid OTP code
```

**Solution**:
1. OTP codes expire after **10 minutes**:
   - Request new OTP if expired
   - Click "Send OTP" again

2. Code must match exactly:
   - Check for typos
   - No spaces
   - 6 digits

3. Email might not be working:
   - Currently OTP is logged to console
   - Check backend terminal for OTP code
   - It's printed in logs

---

### Issue: "Token Expired - Can't Access Chat"

**Error Message**:
```
401 Unauthorized
```

**Solution**:
1. Simply refresh page - should auto-refresh token
2. If still fails, logout and login again:
   - Click your name → Logout
   - Login with email/password
3. Browser issue:
   - Clear cookies (F12 → Application → Cookies)
   - Hard refresh page (Ctrl+F5)

---

## 🖥️ FRONTEND/UI ISSUES

### Issue: "Page Won't Load" or "Blank White Screen"

**Error Message**:
```
404 Not Found
```

**Solution**:
1. Check URL: `http://127.0.0.1:8000/index.html`
   - Note the `/index.html` at end
   - Just `http://127.0.0.1:8000` might show error

2. Check backend is running:
   - Look for `Uvicorn running on` message
   - If not, start it

3. Check browser console for errors:
   - Press F12
   - Go to Console tab
   - Look for red errors
   - Try solution for that specific error

4. Hard refresh:
   - Windows/Linux: Ctrl+F5
   - Mac: Cmd+Shift+R

---

### Issue: "Chat Messages Not Appearing"

**Error Message**:
Messages typed but not showing in chat

**Solution**:
1. Check browser console (F12):
   - See any errors?
   - Focus on red ones

2. Common issues:
   - Backend crashed (check terminal)
   - API key/token invalid (login again)
   - Message too long (limit 10000 chars)

3. Try:
   - Refresh page (F5)
   - Clear browser cache (Ctrl+Shift+Del)
   - Logout and login

---

### Issue: "Documents Won't Upload"

**Error Message**:
```
Upload failed
# or 
File too large
# or
Invalid file type
```

**Solution**:
1. Check file requirements:
   - Must be PDF (`.pdf` extension)
   - Under 100MB in size
   - Valid PDF file (not corrupted)

2. Try different file:
   - Test with simple PDF first
   - Your PDF might be corrupted

3. Check browser console (F12) for exact error:
   - Red message shows real issue
   - Follow solution for that message

4. Check backend logs:
   - Look at terminal where backend runs
   - See actual error message

---

### Issue: "RAG Search Returning No Results"

**Error Message**:
```
No documents found
```

**Solution**:
1. Upload documents first:
   - Click upload button
   - Wait for "Indexing complete"

2. Make sure RAG is enabled:
   - Toggle should be ON
   - Shows as "Use RAG: Yes"

3. Try a different query:
   - Very specific queries work better
   - Avoid single words
   - Try: "explain X in context of Y"

4. Check index status:
   - API endpoint: `/documents/stats/index`
   - Should show: total_vectors > 0

---

### Issue: "Code Syntax Highlighting Not Working"

**Error Message**:
Code blocks appear but no colors

**Solution**:
1. Check if highlight.js loaded:
   - F12 → Console
   - Type: `typeof hljs`
   - Should show: "object"

2. If missing:
   - Check internet connection (CDN needs it)
   - Or add highlight.js to frontend

3. Refresh page:
   - Hard refresh: Ctrl+F5

---

### Issue: "Theme Toggle Not Working"

**Error Message**:
Dark/light mode button doesn't change theme

**Solution**:
1. Check localStorage access:
   - Some browsers block it in private mode
   - Try regular (non-private) window

2. Check browser console for errors:
   - F12 → Console
   - Look for red errors

3. Try manual theme switch:
   - Edit frontend/css/style.css
   - Change color variables directly

---

## 🐛 PERFORMANCE ISSUES

### Issue: "Slow Responses" or "Takes Too Long"

**Normal Timing**:
- First message: 5-10 seconds (model loads)
- Subsequent: 2-5 seconds (Mistral) or 5-10 (DeepSeek)

**If Slower Than Expected**:

1. Check system resources:
   ```bash
   # Windows
   tasklist | findstr ollama
   
   # Unix  
   ps aux | grep ollama
   ```

2. Close background applications:
   - Every GB of RAM helps
   - Close browsers, IDEs, etc.

3. Try Mistral model (fastest):
   - In chat, select "mistral" from dropdown

4. Check network latency:
   - Open DevTools (F12)
   - Network tab
   - Look at request times
   - Should be under 30 seconds total

5. Increase timeout if needed:
   - Edit `backend/config.py`
   - Increase `MODEL_REQUEST_TIMEOUT = 600`

---

### Issue: "API Calls Hanging"

**Error Message**:
Browser spins forever, no response

**Solution**:
1. Stop and restart backend:
   - Ctrl+C in backend terminal
   - Wait 2 seconds
   - Run again

2. Check Ollama:
   - Is it still running?
   - Terminal showing errors?
   - Restart if needed

3. Kill hung processes:
   ```bash
   # Windows
   taskkill /IM python.exe /F
   taskkill /IM ollama.exe /F
   
   # Unix
   pkill -9 ollama
   pkill -9 python
   ```
   Then restart both

---

## 🔧 CONFIGURATION ISSUES

### Issue: "Can't Access From Other Devices"

**Problem**:
Other computers on network can't reach http://192.168.1.x:8000

**Solution**:
1. Start backend with 0.0.0.0:
   ```bash
   python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000
   ```

2. Find your IP:
   ```bash
   # Windows
   ipconfig
   
   # Unix
   ifconfig
   ```
   Look for: `192.168.x.x`

3. Access from other device:
   ```
   http://192.168.1.100:8000/index.html
   ```
   (replace with your actual IP)

4. Check firewall:
   - Windows Firewall might block it
   - Add rule for port 8000
   - Or temporarily disable for testing

---

### Issue: "Port 8000 Already in Use"

**Error Message**:
```
Address already in use
```

**Solution**:
1. Find what's using it:
   ```bash
   # Windows
   netstat -ano | findstr :8000
   
   # Unix
   lsof -i :8000
   ```

2. Stop that process:
   ```bash
   # Windows - using PID from above
   taskkill /PID [PID] /F
   
   # Unix
   kill -9 [PID]
   ```

3. Or use different port:
   ```bash
   python -m uvicorn backend.main:app --port 9000
   # Then visit: http://127.0.0.1:9000/index.html
   ```

---

## 📝 READING LOGS

### Where Are Logs?

```
logs/
└── app.log        ← Main application log
```

### What to Look For

1. **Startup logs** - Check if everything loaded
   ```
   INFO:     Application startup complete
   ```

2. **Request logs** - See API calls
   ```
   INFO:     127.0.0.1 GET /health
   ```

3. **Error logs** - Red flag messages
   ```
   ERROR:    Exception in ASGI application
   ```

4. **Debug info** - Detailed operation logs
   ```
   DEBUG:    Loading model mistral
   ```

### Reading Errors

Error format:
```
[TIMESTAMP] [LEVEL] [MODULE] [MESSAGE]
```

Example:
```
2024-01-15 10:30:45,123 ERROR backend.services.ollama_service Connection to Ollama failed: [Errno 111] Connection refused
```

This tells you:
- **When**: 2024-01-15 10:30:45
- **Severity**: ERROR (critical)
- **Where**: ollama_service module
- **Why**: Connection refused (Ollama not running)

---

## 🆘 STILL STUCK?

### Debug Steps

1. **Restart everything**:
   - Stop backend (Ctrl+C)
   - Stop Ollama (Ctrl+C or close window)
   - Wait 10 seconds
   - Start Ollama: `ollama serve`
   - Start backend

2. **Check logs**:
   - Look in `logs/app.log`
   - Also check terminal output

3. **Clear cache**:
   - Browser: Ctrl+Shift+Delete
   - Delete `database/vidyasetu.db`
   - Delete `knowledge_base/faiss_index/*`

4. **Reinstall**:
   ```bash
   rm -rf venv
   python -m venv venv
   pip install -r requirements.txt
   ```

5. **Check system health**:
   - Disk space: `df -h` (Unix) or `dir` (Windows)
   - Memory: Task Manager (Windows) or `free -h` (Unix)
   - Network: `ping 8.8.8.8`

### Getting Help

If still stuck, collect:
1. Error message (exact text)
2. Log file content (`logs/app.log`)
3. Terminal output (screenshot)
4. System info (Python version, OS, RAM, CPU)
5. Steps to reproduce

---

**Most Common Issues Summary**:
- Ollama not running → Start it first
- Port already in use → Stop other apps
- Model not found → Download models
- Out of RAM → Close other apps
- Database locked → Delete .db file and restart

**Happy troubleshooting!** 🚀
