#!/bin/bash
# VIDYASETU-AI PRO - macOS/Linux Startup Script

echo "=========================================="
echo "VIDYASETU-AI PRO v1.0.0"
echo "=========================================="
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 is not installed"
    echo "Please install Python 3.10+ from https://www.python.org"
    exit 1
fi

# Check if Ollama is installed
if ! command -v ollama &> /dev/null; then
    echo "WARNING: Ollama is not installed"
    echo "Please install Ollama from https://ollama.ai"
    echo ""
fi

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
    if [ $? -ne 0 ]; then
        echo "ERROR: Failed to create virtual environment"
        exit 1
    fi
fi

# Activate virtual environment
source venv/bin/activate
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to activate virtual environment"
    exit 1
fi

# Install requirements
echo "Installing dependencies..."
pip install -r requirements.txt -q
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install dependencies"
    exit 1
fi

# Create necessary directories
mkdir -p database logs knowledge_base/pdfs knowledge_base/faiss_index

echo ""
echo "=========================================="
echo "STARTUP CHECKLIST"
echo "=========================================="
echo "[1] Is Ollama installed?"
echo "[2] Is 'ollama serve' running in another terminal?"
echo ""
echo "If not:"
echo "  1. Download Ollama: https://ollama.ai"
echo "  2. In new terminal run: ollama serve"
echo "  3. In another terminal: "
echo "     ollama pull mistral"
echo "     ollama pull deepseek-coder:6.7b"
echo "     ollama pull all-miniml-l6-v2"
echo ""
echo "Press Enter to continue..."
read

echo ""
echo "Starting VIDYASETU-AI PRO Backend..."
echo ""
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
