#!/bin/bash
# Build frontend first
echo "Building frontend..."
npm run build

# Start Python FastAPI server
echo "Starting Python FastAPI server on port 5000..."
python3 -m uvicorn python_server.main:app --host 0.0.0.0 --port 5000 --reload
