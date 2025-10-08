#!/bin/bash
# Development startup script for CareerBoost AI
# Builds frontend and starts Python/FastAPI backend

echo "🚀 Starting CareerBoost AI..."

# Build frontend
echo "📦 Building frontend..."
npm run build

# Start FastAPI backend with auto-reload
echo "🐍 Starting Python/FastAPI backend on port 5000..."
python3 -m uvicorn backend.main:app --host 0.0.0.0 --port 5000 --reload
