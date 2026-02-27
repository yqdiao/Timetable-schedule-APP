#!/bin/bash
# Start ngrok tunnel - reads PORT from backend/.env
cd "$(dirname "$0")/.."
PORT=$(grep -E '^PORT=' backend/.env 2>/dev/null | cut -d= -f2)
PORT=${PORT:-3100}

# Do NOT use --host-header=rewrite so that Express sees the ngrok hostname
# in req.headers.host, which is needed to set the abuse_interstitial cookie.
npx ngrok http "$PORT"
