#!/bin/bash

# OppBOT - Stop Bot Script
# This script stops the running bot

if [ -f "bot.pid" ]; then
    PID=$(cat bot.pid)
    if ps -p $PID > /dev/null 2>&1; then
        echo "🛑 Stopping bot (PID: $PID)..."
        kill $PID
        rm bot.pid
        echo "✅ Bot stopped successfully"
    else
        echo "⚠️  Bot process not found (PID: $PID)"
        rm bot.pid
    fi
else
    echo "⚠️  bot.pid file not found. Trying to stop by process name..."
    pkill -f 'node dist/index.js' || pkill -f 'ts-node-dev'
    if [ $? -eq 0 ]; then
        echo "✅ Bot stopped successfully"
    else
        echo "❌ No bot process found"
    fi
fi

