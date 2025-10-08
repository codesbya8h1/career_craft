#!/bin/bash
# CareerBoost AI - Startup Script
cd /home/runner/workspace

echo "🚀 Starting CareerBoost AI"

# Kill any existing processes
pkill -f "uvicorn" 2>/dev/null
sleep 1

# Build frontend if needed
if [ ! -d "dist/public" ] || [ ! -f "dist/public/index.html" ]; then
    echo "📦 Building frontend..."
    npm run build
fi

# Start backend
echo "🐍 Starting Python/FastAPI backend..."
exec python3 -m uvicorn backend.main:app --host 0.0.0.0 --port 5000 --reload
