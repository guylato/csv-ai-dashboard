#!/bin/bash
set -e

echo "🚀 Démarrage du CSV AI Dashboard..."

# Backend
cd "$(dirname "$0")/backend"
if [ ! -f .env ]; then
  echo "⚠️  Créez un fichier backend/.env avec votre ANTHROPIC_API_KEY"
  echo "    cp backend/.env.example backend/.env"
  exit 1
fi

echo "▶  Backend  → http://localhost:8000"
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

# Frontend
cd "../frontend"
echo "▶  Frontend → http://localhost:5173"
npm run dev &
FRONTEND_PID=$!

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Arrêt.'" EXIT
wait
