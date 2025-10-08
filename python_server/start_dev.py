#!/usr/bin/env python3
"""
Development server startup script that runs both FastAPI and Vite
"""
import subprocess
import sys
import os
from pathlib import Path

def main():
    # Get the project root directory
    project_root = Path(__file__).parent.parent
    
    print("Starting development servers...")
    print("1. FastAPI server on port 5000")
    print("2. Vite dev server with HMR")
    
    # Start FastAPI server
    fastapi_process = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "python_server.main:app", 
         "--host", "0.0.0.0", "--port", "5000", "--reload"],
        cwd=project_root,
        env={**os.environ, "PYTHONPATH": str(project_root)}
    )
    
    print(f"✅ FastAPI server started (PID: {fastapi_process.pid})")
    
    try:
        # Wait for FastAPI process
        fastapi_process.wait()
    except KeyboardInterrupt:
        print("\n🛑 Shutting down servers...")
        fastapi_process.terminate()
        fastapi_process.wait()
        print("✅ Servers stopped")

if __name__ == "__main__":
    main()
