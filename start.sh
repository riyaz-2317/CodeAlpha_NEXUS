#!/bin/bash

echo ""
echo "  🎥  Nexus Video Conferencing"
echo "  ============================="
echo ""

# Check Node
if ! command -v node &> /dev/null; then
  echo "  ❌  Node.js not found. Install from https://nodejs.org"
  exit 1
fi

echo "  ✅  Node $(node -v) detected"

# Copy .env if needed
if [ ! -f .env ]; then
  cp .env.example .env
  echo "  📄  Created .env from .env.example (edit it to add MongoDB)"
fi

# Install deps
if [ ! -d node_modules ]; then
  echo "  📦  Installing server dependencies..."
  npm install --silent
fi

if [ ! -d client/node_modules ]; then
  echo "  📦  Installing client dependencies..."
  cd client && npm install --silent && cd ..
fi

echo ""
echo "  🚀  Starting Nexus..."
echo "  → Frontend: http://localhost:3000"
echo "  → Backend:  http://localhost:5000"
echo "  → Open your browser at http://localhost:3000"
echo ""

npm run dev
