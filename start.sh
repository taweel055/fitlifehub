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

# Check if .env files exist
if [ ! -f "server/.env" ]; then
    echo "Warning: server/.env file not found. Please create it based on server/.env.example."
    echo "Would you like to continue anyway? (y/n)"
    read -r response
    if [[ "$response" =~ ^([nN][oO]|[nN])$ ]]; then
        exit 1
    fi
fi

if [ ! -f "client/.env" ]; then
    echo "Warning: client/.env file not found. Please create it based on client/.env.example."
    echo "Would you like to continue anyway? (y/n)"
    read -r response
    if [[ "$response" =~ ^([nN][oO]|[nN])$ ]]; then
        exit 1
    fi
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ] || [ ! -d "client/node_modules" ] || [ ! -d "server/node_modules" ]; then
    echo "Installing dependencies..."
    npm run install-all
fi

# Start the development server
echo "Starting development server..."
echo "Frontend will be available at: http://localhost:3000"
echo "Backend API will be available at: http://localhost:5000/api"
echo "Press Ctrl+C to stop the servers."
npm run dev

# This script will keep running until the development server is stopped
