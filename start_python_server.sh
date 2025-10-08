#!/bin/bash
# Start the Python FastAPI server
cd /home/runner/workspace
python3 -m uvicorn python_server.main:app --host 0.0.0.0 --port 5000 --reload
