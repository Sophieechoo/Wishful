#!/bin/bash

echo "🚀 Starting Wishful Backend Server..."
echo "📍 Working directory: $(pwd)"

# Navigate to backend directory
cd "$(dirname "$0")/backend"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Start the development server
echo "🔥 Starting local development server..."
echo "🌐 Server will be available at: http://localhost:3001"
echo "📊 DynamoDB: Will try AWS connection, fallback to local JSON files"
echo "⚡ Press Ctrl+C to stop the server"
echo ""

npm run dev