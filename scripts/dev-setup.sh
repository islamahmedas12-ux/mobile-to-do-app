#!/bin/bash

# Development Environment Setup Script for To-Do App
# Usage: ./scripts/dev-setup.sh [command]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    print_info "Checking prerequisites..."

    # Check Docker
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi

    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi

    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_warning "Node.js is not installed locally. Docker will be used instead."
    else
        print_info "Node.js version: $(node --version)"
    fi

    print_success "Prerequisites check completed!"
}

# Setup environment files
setup_env_files() {
    print_info "Setting up environment files..."

    # Backend .env
    if [ ! -f "backend/.env" ]; then
        print_info "Creating backend/.env file..."
        cat > backend/.env << 'EOF'
NODE_ENV=development
PORT=8000
DB_HOST=db
DB_PORT=5432
DB_NAME=todo_app_dev
DB_USER=todo_admin
DB_PASSWORD=todo_secure_2026
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=redis_secure_2026
JWT_SECRET=jwt_super_secure_secret_2026
JWT_EXPIRES_IN=7d
API_BASE_URL=http://localhost:8000
CORS_ORIGIN=http://localhost:3000
EMAIL_HOST=mailhog
EMAIL_PORT=1025
UPLOAD_MAX_SIZE=10485760
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX=100
LOG_LEVEL=debug
EOF
        print_success "Backend .env file created"
    else
        print_warning "Backend .env file already exists"
    fi

    # Frontend .env
    if [ ! -f "frontend/.env" ]; then
        print_info "Creating frontend/.env file..."
        cat > frontend/.env << 'EOF'
VITE_APP_ENV=development
VITE_API_BASE_URL=http://localhost:8000/api
VITE_WS_URL=ws://localhost:8000
VITE_APP_NAME=Todo App
VITE_APP_VERSION=1.0.0
VITE_DEBUG=true
VITE_SENTRY_DSN=
VITE_ANALYTICS_ID=
EOF
        print_success "Frontend .env file created"
    else
        print_warning "Frontend .env file already exists"
    fi
}

# Initialize database
init_database() {
    print_info "Initializing database..."

    # Wait for PostgreSQL to be ready
    print_info "Waiting for PostgreSQL to start..."
    docker-compose exec db sh -c 'until pg_isready -U todo_admin -d todo_app_dev; do sleep 1; done'

    # Run database migrations (will be implemented later)
    print_info "Database migrations will be run when backend is implemented"

    print_success "Database initialization completed!"
}

# Start development environment
start_dev() {
    print_info "Starting development environment..."

    # Build and start services
    docker-compose up -d --build

    print_info "Waiting for services to be healthy..."
    sleep 10

    # Check service health
    print_info "Checking service health..."

    # Database health
    if docker-compose exec -T db pg_isready -U todo_admin -d todo_app_dev &> /dev/null; then
        print_success "Database is healthy"
    else
        print_error "Database health check failed"
    fi

    # Redis health
    if docker-compose exec -T redis redis-cli -a redis_secure_2026 ping &> /dev/null; then
        print_success "Redis is healthy"
    else
        print_error "Redis health check failed"
    fi

    print_success "Development environment started successfully!"
    print_info "Services available at:"
    echo "  - Frontend Web App: http://localhost:3000"
    echo "  - Backend API: http://localhost:8000/api"
    echo "  - API Docs: http://localhost:8000/docs"
    echo "  - pgAdmin: http://localhost:8080"
    echo "  - Redis Commander: http://localhost:8081"
    echo "  - Prometheus: http://localhost:9090"
    echo "  - Grafana: http://localhost:3001"
    echo "  - MailHog: http://localhost:8025"
}

# Stop development environment
stop_dev() {
    print_info "Stopping development environment..."
    docker-compose down
    print_success "Development environment stopped!"
}

# Clean up development environment
clean_dev() {
    print_warning "This will remove all containers, volumes, and networks!"
    read -p "Are you sure? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_info "Cleaning up development environment..."
        docker-compose down -v --remove-orphans
        docker-compose rm -f
        docker volume prune -f
        print_success "Development environment cleaned up!"
    else
        print_info "Clean up cancelled."
    fi
}

# Show logs
show_logs() {
    service=${2:-}
    if [ -z "$service" ]; then
        print_info "Showing logs for all services..."
        docker-compose logs -f
    else
        print_info "Showing logs for service: $service"
        docker-compose logs -f "$service"
    fi
}

# Show status
show_status() {
    print_info "Development environment status:"
    docker-compose ps
    echo ""
    print_info "Docker volumes:"
    docker volume ls | grep mobile-to-do-app
    echo ""
    print_info "Docker networks:"
    docker network ls | grep mobile-to-do-app
}

# Install dependencies locally
install_deps() {
    print_info "Installing dependencies locally..."

    # Backend
    if [ -f "backend/package.json" ]; then
        print_info "Installing backend dependencies..."
        cd backend && npm install && cd ..
        print_success "Backend dependencies installed"
    fi

    # Frontend
    if [ -f "frontend/package.json" ]; then
        print_info "Installing frontend dependencies..."
        cd frontend && npm install && cd ..
        print_success "Frontend dependencies installed"
    fi

    # Mobile
    if [ -f "mobile/package.json" ]; then
        print_info "Installing mobile dependencies..."
        cd mobile && npm install && cd ..
        print_success "Mobile dependencies installed"
    fi
}

# Main script logic
case "${1:-start}" in
    "check")
        check_prerequisites
        ;;
    "setup")
        check_prerequisites
        setup_env_files
        ;;
    "start")
        check_prerequisites
        setup_env_files
        start_dev
        ;;
    "stop")
        stop_dev
        ;;
    "restart")
        stop_dev
        start_dev
        ;;
    "clean")
        clean_dev
        ;;
    "logs")
        show_logs "$@"
        ;;
    "status")
        show_status
        ;;
    "deps")
        install_deps
        ;;
    "help")
        echo "Usage: $0 [command]"
        echo ""
        echo "Commands:"
        echo "  check     - Check prerequisites"
        echo "  setup     - Setup environment files"
        echo "  start     - Start development environment (default)"
        echo "  stop      - Stop development environment"
        echo "  restart   - Restart development environment"
        echo "  clean     - Clean up all containers and volumes"
        echo "  logs      - Show logs [service]"
        echo "  status    - Show environment status"
        echo "  deps      - Install dependencies locally"
        echo "  help      - Show this help message"
        ;;
    *)
        print_error "Unknown command: $1"
        print_info "Use '$0 help' to see available commands"
        exit 1
        ;;
esac