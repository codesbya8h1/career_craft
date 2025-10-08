#!/usr/bin/env node
/**
 * Redirect script for the Python/FastAPI backend
 * This file exists only to maintain compatibility with the existing workflow
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = resolve(__dirname, '..');

console.log('🚀 Starting CareerBoost AI (Python/FastAPI Backend)');
console.log('📦 Building frontend...');

// Build frontend first (always in production mode)
const buildProcess = spawn('npm', ['run', 'build'], {
  cwd: projectRoot,
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, NODE_ENV: 'production' }
});

buildProcess.on('close', (code) => {
  if (code !== 0) {
    console.error('❌ Frontend build failed');
    process.exit(code || 1);
  }

  console.log('🐍 Starting Python/FastAPI backend on port 5000...');
  
  // Start Python backend
  const backendProcess = spawn('python3', [
    '-m', 'uvicorn',
    'backend.main:app',
    '--host', '0.0.0.0',
    '--port', '5000',
    '--reload'
  ], {
    cwd: projectRoot,
    stdio: 'inherit',
    shell: true
  });

  backendProcess.on('close', (code) => {
    process.exit(code || 0);
  });

  // Handle shutdown
  process.on('SIGINT', () => {
    backendProcess.kill('SIGINT');
  });
  process.on('SIGTERM', () => {
    backendProcess.kill('SIGTERM');
  });
});
