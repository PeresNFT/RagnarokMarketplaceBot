#!/bin/bash

# OppBOT - Discord Bot Production Startup Script
# This script starts the bot in production mode

echo "🚀 Starting OppBOT in Production Mode..."
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

# Check if Prisma Client is generated
if [ ! -d "node_modules/@prisma/client" ]; then
    echo "🔧 Generating Prisma Client..."
    npm run prisma:generate
    echo ""
fi

# Check if build directory exists
if [ ! -d "dist" ]; then
    echo "🔨 Building project..."
    npm run build
    echo ""
fi

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚠️  Warning: .env file not found!"
    echo "   Please create a .env file with your Discord credentials."
    echo ""
    exit 1
fi

# Start the bot
echo "✅ Starting bot in production mode..."
echo "   Press Ctrl+C to stop the bot"
echo ""
npm start

