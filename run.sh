#!/bin/bash

# FitLifeHub Startup Script
echo "Starting FitLifeHub..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Node.js is not installed. Please install Node.js v14 or higher."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "npm is not installed. Please install npm."
    exit 1
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ] || [ ! -d "client/node_modules" ] || [ ! -d "server/node_modules" ]; then
    echo "Installing dependencies..."
    npm run install-all
fi

# Start the development server
echo "Starting development server..."
npm run dev

# This script will keep running until the development server is stopped
