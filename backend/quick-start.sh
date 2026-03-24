#!/bin/bash

echo "🚀 Todo App Backend - Quick Start Script"
echo "========================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm $(npm -v) detected"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo ""
    echo "📄 Creating .env file from .env.example..."
    cp .env.example .env
    echo "✅ .env file created"
    echo "⚠️  Please update the .env file with your actual configuration"
    echo "   Especially DATABASE_URL and JWT secrets"
fi

# Check if PostgreSQL is running (optional)
if command -v pg_isready &> /dev/null; then
    if pg_isready -q; then
        echo "✅ PostgreSQL is running"
    else
        echo "⚠️  PostgreSQL is not running or not accessible"
        echo "   Please start PostgreSQL and update DATABASE_URL in .env"
    fi
else
    echo "ℹ️  pg_isready not found. Please ensure PostgreSQL is running"
fi

# Generate Prisma client
echo ""
echo "🔨 Generating Prisma client..."
npm run db:generate

if [ $? -ne 0 ]; then
    echo "❌ Failed to generate Prisma client"
    echo "   Please check your DATABASE_URL in .env file"
    exit 1
fi

echo "✅ Prisma client generated"

# Run database migrations (if database is available)
echo ""
echo "🗄️  Running database migrations..."
npm run db:migrate:dev

if [ $? -ne 0 ]; then
    echo "⚠️  Database migrations failed"
    echo "   This might be because the database is not accessible"
    echo "   Please check your DATABASE_URL and ensure PostgreSQL is running"
else
    echo "✅ Database migrations completed"

    # Seed database
    echo ""
    echo "🌱 Seeding database..."
    npm run db:seed

    if [ $? -eq 0 ]; then
        echo "✅ Database seeding completed"
    else
        echo "⚠️  Database seeding failed (this is optional)"
    fi
fi

# Build the project
echo ""
echo "🏗️  Building the project..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi

echo "✅ Build completed"

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Update .env file with your actual configuration"
echo "2. Ensure PostgreSQL is running"
echo "3. Run 'npm run dev' to start the development server"
echo "4. Visit http://localhost:8000/api/v1/health to check if everything is working"
echo ""
echo "Available commands:"
echo "  npm run dev          - Start development server"
echo "  npm run dev:debug    - Start with debugging"
echo "  npm run build        - Build for production"
echo "  npm start            - Start production server"
echo "  npm test             - Run tests"
echo "  npm run db:studio    - Open Prisma Studio"
echo ""
echo "Happy coding! 🚀"