#!/bin/sh

# Docker entrypoint script for production backend
set -e

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to wait for database
wait_for_db() {
    log_info "Waiting for database connection..."

    # Extract database connection details from DATABASE_URL
    DB_HOST="${DB_HOST:-localhost}"
    DB_PORT="${DB_PORT:-5432}"

    max_attempts=30
    attempt=1

    while [ $attempt -le $max_attempts ]; do
        if pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" >/dev/null 2>&1; then
            log_info "Database is ready!"
            break
        else
            if [ $attempt -eq $max_attempts ]; then
                log_error "Failed to connect to database after $max_attempts attempts"
                exit 1
            fi
            log_warn "Database not ready, attempt $attempt/$max_attempts. Retrying in 2 seconds..."
            sleep 2
            attempt=$((attempt + 1))
        fi
    done
}

# Function to run database migrations
run_migrations() {
    log_info "Running database migrations..."
    if npx prisma migrate deploy; then
        log_info "Migrations completed successfully"
    else
        log_error "Migration failed"
        exit 1
    fi
}

# Function to seed database (optional)
seed_database() {
    if [ "$RUN_SEED" = "true" ]; then
        log_info "Seeding database..."
        if npm run db:seed; then
            log_info "Database seeded successfully"
        else
            log_warn "Database seeding failed, continuing..."
        fi
    fi
}

# Function to validate environment
validate_env() {
    log_info "Validating environment variables..."

    required_vars="DATABASE_URL JWT_SECRET"
    for var in $required_vars; do
        if [ -z "$(eval echo \$$var)" ]; then
            log_error "Required environment variable $var is not set"
            exit 1
        fi
    done

    log_info "Environment validation passed"
}

# Function to start application
start_app() {
    log_info "Starting Todo App Backend..."
    log_info "Environment: ${NODE_ENV:-development}"
    log_info "Port: ${PORT:-8000}"

    # Start the application
    exec node dist/server.js
}

# Main execution
main() {
    log_info "🚀 Todo App Backend - Production Setup"
    log_info "======================================="

    # Validate environment
    validate_env

    # Wait for database
    wait_for_db

    # Run migrations
    run_migrations

    # Seed database if needed
    seed_database

    # Start application
    start_app
}

# Execute main function
main "$@"