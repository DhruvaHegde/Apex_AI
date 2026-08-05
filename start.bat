@echo off
echo ======================================
echo Starting VIDYASETU-AI System
echo ======================================
echo.
echo Setting offline-friendly environment...
set HF_HUB_OFFLINE=1
set TRANSFORMERS_OFFLINE=1
set SENTENCE_TRANSFORMERS_HOME=%CD%\knowledge_base\.models
echo.
echo Activating virtual environment...
call venv\Scripts\activate
echo.
echo Starting Ollama...
start cmd /k "ollama serve"
timeout /t 3 >nul
echo.
echo Starting Backend Server...
start cmd /k "venv\Scripts\activate && uvicorn backend.main:app --host 127.0.0.1 --port 8000"
timeout /t 3 >nul
echo.
echo Starting Frontend Server...
start cmd /k "cd frontend && python -m http.server 3000"
timeout /t 3 >nul
echo.
echo Opening Browser...
start http://localhost:3000
echo.
echo ======================================
echo VIDYASETU-AI is running
echo ======================================
pause
