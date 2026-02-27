#!/bin/bash
# Clean up port and ngrok before starting - fixes "close then reopen" issues
# Use: npm run start:public:clean

set -e
cd "$(dirname "$0")/.."

# Read PORT from backend/.env to stay in sync
if [ -f backend/.env ]; then
  export $(grep -E '^PORT=' backend/.env | xargs) 2>/dev/null || true
fi
PORT=${PORT:-3100}

echo "Cleaning up before start (port $PORT)..."

# Kill process on port
PIDS=$(lsof -ti:$PORT 2>/dev/null || true)
if [ -n "$PIDS" ]; then
  echo "  Stopping process on port $PORT..."
  echo "$PIDS" | xargs kill -9 2>/dev/null || true
fi

# Kill any running ngrok (fixes ERR_NGROK_334 "endpoint already online")
if pgrep -x ngrok >/dev/null 2>&1; then
  echo "  Stopping existing ngrok..."
  pkill ngrok 2>/dev/null || true
fi

echo "  Waiting 3 seconds for cleanup..."
sleep 3

# Auto-build frontend if dist folder is missing
if [ ! -f frontend/dist/index.html ]; then
  echo "  Frontend not built — running npm run build..."
  npm run build
fi

echo "Starting server + ngrok..."
exec npx concurrently -k -n server,tunnel "npm run start" "sleep 4 && npm run tunnel"
