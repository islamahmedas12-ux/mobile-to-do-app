#!/bin/bash

# Production Deployment Script for Todo App
# Usage: ./scripts/deploy.sh [staging|production] [--force] [--no-backup]

set -euo pipefail

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
DOCKER_REGISTRY="ghcr.io"
IMAGE_PREFIX="${DOCKER_REGISTRY}/${GITHUB_REPOSITORY:-todo-app}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_debug() {
    if [[ "${DEBUG:-}" == "true" ]]; then
        echo -e "${BLUE}[DEBUG]${NC} $1"
    fi
}

# Help function
show_help() {
    cat << EOF
🚀 Todo App Deployment Script

Usage: $0 [ENVIRONMENT] [OPTIONS]

ENVIRONMENTS:
    staging     Deploy to staging environment
    production  Deploy to production environment

OPTIONS:
    --force         Force deployment without confirmations
    --no-backup     Skip database backup
    --tag TAG       Use specific image tag (default: latest)
    --help          Show this help message

EXAMPLES:
    $0 staging
    $0 production --force
    $0 production --tag v1.2.3 --no-backup

ENVIRONMENT VARIABLES:
    DOCKER_REGISTRY     Container registry (default: ghcr.io)
    GITHUB_REPOSITORY   Repository name for image naming
    DEBUG              Enable debug output (true/false)

EOF
}

# Parse command line arguments
parse_args() {
    ENVIRONMENT=""
    FORCE_DEPLOY=false
    NO_BACKUP=false
    IMAGE_TAG="latest"

    while [[ $# -gt 0 ]]; do
        case $1 in
            staging|production)
                ENVIRONMENT="$1"
                shift
                ;;
            --force)
                FORCE_DEPLOY=true
                shift
                ;;
            --no-backup)
                NO_BACKUP=true
                shift
                ;;
            --tag)
                IMAGE_TAG="$2"
                shift 2
                ;;
            --help|-h)
                show_help
                exit 0
                ;;
            *)
                log_error "Unknown option: $1"
                show_help
                exit 1
                ;;
        esac
    done

    if [[ -z "$ENVIRONMENT" ]]; then
        log_error "Environment not specified"
        show_help
        exit 1
    fi
}

# Validation functions
check_prerequisites() {
    log_info "🔍 Checking prerequisites..."

    local missing_tools=()

    # Check required tools
    for tool in docker docker-compose git curl jq; do
        if ! command -v "$tool" &> /dev/null; then
            missing_tools+=("$tool")
        fi
    done

    if [[ ${#missing_tools[@]} -ne 0 ]]; then
        log_error "Missing required tools: ${missing_tools[*]}"
        exit 1
    fi

    # Check Docker daemon
    if ! docker info &> /dev/null; then
        log_error "Docker daemon is not running"
        exit 1
    fi

    # Check environment file
    if [[ ! -f "$PROJECT_ROOT/.env.$ENVIRONMENT" ]]; then
        log_error "Environment file .env.$ENVIRONMENT not found"
        exit 1
    fi

    log_info "✅ Prerequisites check passed"
}

# Load environment configuration
load_env_config() {
    log_info "📋 Loading $ENVIRONMENT configuration..."

    # Load environment variables
    set -a
    source "$PROJECT_ROOT/.env.$ENVIRONMENT"
    set +a

    log_debug "Environment: $ENVIRONMENT"
    log_debug "Database: ${POSTGRES_DB}"
    log_debug "Image tag: $IMAGE_TAG"
}

# Pre-deployment checks
pre_deployment_checks() {
    log_info "🔍 Running pre-deployment checks..."

    # Check if services are healthy in current deployment
    if docker-compose -f "$PROJECT_ROOT/docker-compose.prod.yml" ps &> /dev/null; then
        log_info "Current deployment detected, checking health..."

        # Check database connectivity
        if ! docker-compose -f "$PROJECT_ROOT/docker-compose.prod.yml" exec -T db pg_isready -U "$POSTGRES_USER" &> /dev/null; then
            log_warn "Database health check failed"
        fi
    fi

    # Verify images exist
    log_info "Verifying Docker images..."
    for service in backend frontend; do
        local image="${IMAGE_PREFIX}-${service}:${IMAGE_TAG}"
        if ! docker manifest inspect "$image" &> /dev/null; then
            log_error "Image $image not found in registry"
            exit 1
        fi
        log_debug "✅ Image found: $image"
    done

    log_info "✅ Pre-deployment checks passed"
}

# Database backup
backup_database() {
    if [[ "$NO_BACKUP" == "true" ]]; then
        log_info "⏭️ Skipping database backup (--no-backup flag)"
        return 0
    fi

    log_info "💾 Creating database backup..."

    local backup_dir="$PROJECT_ROOT/backups"
    local backup_file="$backup_dir/db_backup_$(date +%Y%m%d_%H%M%S).sql"

    mkdir -p "$backup_dir"

    if docker-compose -f "$PROJECT_ROOT/docker-compose.prod.yml" exec -T db pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > "$backup_file"; then
        log_info "✅ Database backup created: $backup_file"
    else
        log_error "Database backup failed"
        if [[ "$FORCE_DEPLOY" != "true" ]]; then
            exit 1
        else
            log_warn "Continuing deployment despite backup failure (--force flag)"
        fi
    fi
}

# Pull latest images
pull_images() {
    log_info "📥 Pulling latest Docker images..."

    for service in backend frontend; do
        local image="${IMAGE_PREFIX}-${service}:${IMAGE_TAG}"
        log_info "Pulling $image..."
        if docker pull "$image"; then
            log_debug "✅ Pulled: $image"
        else
            log_error "Failed to pull: $image"
            exit 1
        fi
    done

    log_info "✅ All images pulled successfully"
}

# Deploy application
deploy_application() {
    log_info "🚀 Deploying application..."

    cd "$PROJECT_ROOT"

    # Update environment variables for docker-compose
    export IMAGE_TAG
    export ENVIRONMENT

    # Deploy with docker-compose
    log_info "Starting services..."
    if docker-compose -f docker-compose.prod.yml up -d; then
        log_info "✅ Services started successfully"
    else
        log_error "Deployment failed"
        exit 1
    fi

    # Wait for services to be healthy
    log_info "⏳ Waiting for services to be ready..."
    local max_wait=300
    local wait_time=0
    local check_interval=10

    while [[ $wait_time -lt $max_wait ]]; do
        local healthy_services=0

        # Check backend health
        if curl -sf "http://localhost:8000/api/health" &> /dev/null; then
            ((healthy_services++))
        fi

        # Check frontend health
        if curl -sf "http://localhost:3000/health" &> /dev/null; then
            ((healthy_services++))
        fi

        if [[ $healthy_services -eq 2 ]]; then
            log_info "✅ All services are healthy"
            break
        fi

        log_info "Waiting for services to be ready... ($wait_time/${max_wait}s)"
        sleep $check_interval
        ((wait_time += check_interval))
    done

    if [[ $wait_time -ge $max_wait ]]; then
        log_error "Services did not become healthy within $max_wait seconds"
        exit 1
    fi
}

# Post-deployment verification
post_deployment_verification() {
    log_info "🔍 Running post-deployment verification..."

    local api_url="http://localhost:8000/api"
    local frontend_url="http://localhost:3000"

    # Test API endpoints
    log_info "Testing API endpoints..."
    if curl -sf "$api_url/health" | jq -e '.status == "ok"' &> /dev/null; then
        log_info "✅ API health check passed"
    else
        log_error "API health check failed"
        exit 1
    fi

    # Test frontend
    log_info "Testing frontend..."
    if curl -sf "$frontend_url/health" &> /dev/null; then
        log_info "✅ Frontend health check passed"
    else
        log_error "Frontend health check failed"
        exit 1
    fi

    # Test database connectivity
    log_info "Testing database connectivity..."
    if docker-compose -f "$PROJECT_ROOT/docker-compose.prod.yml" exec -T backend node -e "require('./dist/database').testConnection()" &> /dev/null; then
        log_info "✅ Database connectivity test passed"
    else
        log_warn "Database connectivity test failed (non-critical)"
    fi

    log_info "✅ Post-deployment verification completed"
}

# Cleanup old resources
cleanup_resources() {
    log_info "🧹 Cleaning up old resources..."

    # Remove unused Docker images
    docker image prune -f &> /dev/null || true

    # Remove old backups (keep last 10)
    if [[ -d "$PROJECT_ROOT/backups" ]]; then
        local backup_count=$(find "$PROJECT_ROOT/backups" -name "db_backup_*.sql" | wc -l)
        if [[ $backup_count -gt 10 ]]; then
            find "$PROJECT_ROOT/backups" -name "db_backup_*.sql" -type f -printf '%T@ %p\n' | sort -n | head -n $((backup_count - 10)) | cut -d' ' -f2- | xargs rm -f
            log_info "Removed old backups (kept last 10)"
        fi
    fi

    log_info "✅ Cleanup completed"
}

# Send deployment notification
send_notification() {
    local status="$1"
    local message="$2"

    if [[ -n "${SLACK_WEBHOOK_URL:-}" ]]; then
        local color="good"
        if [[ "$status" != "success" ]]; then
            color="danger"
        fi

        local payload=$(jq -n \
            --arg text "$message" \
            --arg color "$color" \
            --arg environment "$ENVIRONMENT" \
            --arg tag "$IMAGE_TAG" \
            '{
                "attachments": [{
                    "color": $color,
                    "fields": [
                        {"title": "Environment", "value": $environment, "short": true},
                        {"title": "Version", "value": $tag, "short": true},
                        {"title": "Status", "value": $text, "short": false}
                    ]
                }]
            }')

        curl -X POST -H 'Content-type: application/json' --data "$payload" "$SLACK_WEBHOOK_URL" &> /dev/null || true
    fi
}

# Rollback function
rollback_deployment() {
    log_error "🔄 Rolling back deployment..."

    # Stop current deployment
    docker-compose -f "$PROJECT_ROOT/docker-compose.prod.yml" down

    # TODO: Implement rollback to previous version
    log_error "Rollback not implemented yet. Manual intervention required."
}

# Confirmation prompt
confirm_deployment() {
    if [[ "$FORCE_DEPLOY" == "true" ]]; then
        return 0
    fi

    log_warn "⚠️  About to deploy to $ENVIRONMENT environment"
    log_warn "   Image tag: $IMAGE_TAG"
    log_warn "   Database: $POSTGRES_DB"

    read -p "Are you sure you want to continue? (yes/no): " -r
    if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
        log_info "Deployment cancelled by user"
        exit 0
    fi
}

# Main function
main() {
    log_info "🚀 Todo App Deployment Script Started"
    log_info "====================================="

    parse_args "$@"

    # Trap to handle errors
    trap 'log_error "Deployment failed at line $LINENO"; send_notification "failed" "Deployment failed"; exit 1' ERR

    check_prerequisites
    load_env_config
    confirm_deployment
    pre_deployment_checks
    backup_database
    pull_images
    deploy_application
    post_deployment_verification
    cleanup_resources

    local deployment_message="✅ Deployment to $ENVIRONMENT completed successfully"
    log_info "$deployment_message"
    send_notification "success" "$deployment_message"

    log_info "🎉 Deployment completed successfully!"
}

# Execute main function
main "$@"