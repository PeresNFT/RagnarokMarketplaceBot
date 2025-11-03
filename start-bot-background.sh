#!/bin/bash

# OppBOT - Discord Bot Background Startup Script
# This script starts the bot in the background using nohup

echo "🚀 Starting OppBOT in Background Mode..."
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

# Start the bot in background
echo "✅ Starting bot in background..."
echo "   Logs will be saved to bot.log"
echo "   To stop the bot, use: pkill -f 'node dist/index.js'"
echo ""

nohup npm start > bot.log 2>&1 &
echo $! > bot.pid

echo "Bot started with PID: $(cat bot.pid)"
echo "To view logs: tail -f bot.log"
echo "To stop the bot: ./stop-bot.sh"

