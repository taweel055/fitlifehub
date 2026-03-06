#!/bin/bash
set -euo pipefail

# Only run in remote (Claude Code on the web) environments
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "$CLAUDE_PROJECT_DIR"

# Install root dependencies (concurrently, nodemon)
npm install

# Install server dependencies
cd server
npm install
cd ..

# Install client dependencies (--legacy-peer-deps needed for @stripe/react-stripe-js + React 19)
cd client
npm install --legacy-peer-deps
cd ..
