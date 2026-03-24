#!/bin/bash

# Monitoring and Maintenance Script for Todo App
# Usage: ./scripts/monitoring.sh [command] [options]

set -euo pipefail

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
COMPOSE_FILE="$PROJECT_ROOT/docker-compose.prod.yml"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Logging
log_info() { echo -e "${GREEN}[INFO]${NC} $1"; }
log_warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }
log_debug() { echo -e "${BLUE}[DEBUG]${NC} $1"; }

# Help
show_help() {
    cat << EOF
🔍 Todo App Monitoring & Maintenance Script

COMMANDS:
    health          Check overall system health
    status          Show service status
    logs            Show service logs
    metrics         Display system metrics
    backup          Create database backup
    restore         Restore database from backup
    cleanup         Clean up old data and files
    update          Update service images
    restart         Restart services
    scale           Scale services up/down

OPTIONS:
    --service NAME  Target specific service
    --follow        Follow log output
    --lines N       Show last N lines of logs
    --backup-file   Specify backup file for restore

EXAMPLES:
    $0 health
    $0 status --service backend
    $0 logs --service frontend --follow
    $0 backup
    $0 restore --backup-file backup_20240324.sql
    $0 scale --service backend --replicas 3

EOF
}

# Health check
check_health() {
    log_info "🏥 Checking system health..."

    local overall_status="healthy"

    # Check Docker daemon
    if ! docker info &> /dev/null; then
        log_error "❌ Docker daemon not running"
        overall_status="unhealthy"
    else
        log_info "✅ Docker daemon is running"
    fi

    # Check services
    log_info "Checking service health..."

    local services=("db" "redis" "backend" "frontend" "nginx")
    for service in "${services[@]}"; do
        if docker-compose -f "$COMPOSE_FILE" ps "$service" | grep -q "Up"; then
            # Check health status
            local health_status=$(docker-compose -f "$COMPOSE_FILE" ps "$service" | awk 'NR==2 {print $4}')
            if [[ "$health_status" == *"healthy"* ]] || [[ "$health_status" == *"Up"* ]]; then
                log_info "✅ $service is healthy"
            else
                log_warn "⚠️  $service is up but not healthy: $health_status"
                overall_status="degraded"
            fi
        else
            log_error "❌ $service is not running"
            overall_status="unhealthy"
        fi
    done

    # Check disk space
    log_info "Checking disk space..."
    local disk_usage=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')
    if [[ $disk_usage -gt 90 ]]; then
        log_error "❌ Disk space critical: ${disk_usage}% used"
        overall_status="unhealthy"
    elif [[ $disk_usage -gt 80 ]]; then
        log_warn "⚠️  Disk space warning: ${disk_usage}% used"
        if [[ "$overall_status" == "healthy" ]]; then
            overall_status="degraded"
        fi
    else
        log_info "✅ Disk space OK: ${disk_usage}% used"
    fi

    # Check memory usage
    log_info "Checking memory usage..."
    local memory_info=$(free | awk 'NR==2{printf "%.0f", $3*100/$2}')
    if [[ $memory_info -gt 90 ]]; then
        log_error "❌ Memory usage critical: ${memory_info}%"
        overall_status="unhealthy"
    elif [[ $memory_info -gt 80 ]]; then
        log_warn "⚠️  Memory usage warning: ${memory_info}%"
        if [[ "$overall_status" == "healthy" ]]; then
            overall_status="degraded"
        fi
    else
        log_info "✅ Memory usage OK: ${memory_info}%"
    fi

    # API health check
    log_info "Checking API endpoints..."
    if curl -sf http://localhost:8000/api/health | jq -e '.status == "ok"' &> /dev/null; then
        log_info "✅ Backend API is responding"
    else
        log_error "❌ Backend API not responding"
        overall_status="unhealthy"
    fi

    if curl -sf http://localhost:3000/health &> /dev/null; then
        log_info "✅ Frontend is responding"
    else
        log_error "❌ Frontend not responding"
        overall_status="unhealthy"
    fi

    # Database connectivity
    log_info "Checking database connectivity..."
    if docker-compose -f "$COMPOSE_FILE" exec -T db pg_isready -U "$POSTGRES_USER" &> /dev/null; then
        log_info "✅ Database is accessible"
    else
        log_error "❌ Database not accessible"
        overall_status="unhealthy"
    fi

    # Overall status
    case "$overall_status" in
        "healthy")
            log_info "🎉 Overall system status: HEALTHY"
            exit 0
            ;;
        "degraded")
            log_warn "⚠️  Overall system status: DEGRADED"
            exit 1
            ;;
        "unhealthy")
            log_error "💀 Overall system status: UNHEALTHY"
            exit 2
            ;;
    esac
}

# Service status
show_status() {
    local service="${1:-}"

    log_info "📊 Service Status"
    log_info "================"

    if [[ -n "$service" ]]; then
        docker-compose -f "$COMPOSE_FILE" ps "$service"
        echo
        docker-compose -f "$COMPOSE_FILE" logs --tail=10 "$service"
    else
        docker-compose -f "$COMPOSE_FILE" ps
        echo
        log_info "Docker system info:"
        docker system df
    fi
}

# Show logs
show_logs() {
    local service="${1:-}"
    local follow="${2:-false}"
    local lines="${3:-100}"

    local args=(--tail="$lines")

    if [[ "$follow" == "true" ]]; then
        args+=(--follow)
    fi

    if [[ -n "$service" ]]; then
        args+=("$service")
    fi

    docker-compose -f "$COMPOSE_FILE" logs "${args[@]}"
}

# System metrics
show_metrics() {
    log_info "📈 System Metrics"
    log_info "================"

    # Container stats
    log_info "Container Resource Usage:"
    docker stats --no-stream --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}\t{{.BlockIO}}"

    echo

    # System resources
    log_info "System Resources:"
    echo "CPU Usage:"
    top -bn1 | grep "Cpu(s)" | awk '{print $2 " " $4}'

    echo "Memory Usage:"
    free -h | awk 'NR==2{printf "Used: %s/%s (%.2f%%)\n", $3,$2,$3*100/$2 }'

    echo "Disk Usage:"
    df -h / | awk 'NR==2{printf "Used: %s/%s (%s)\n", $3,$2,$5}'

    echo

    # Database metrics
    log_info "Database Metrics:"
    if docker-compose -f "$COMPOSE_FILE" exec -T db psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "
        SELECT
            COUNT(*) as total_connections,
            COUNT(*) FILTER (WHERE state = 'active') as active_connections
        FROM pg_stat_activity;
    " &> /dev/null; then
        docker-compose -f "$COMPOSE_FILE" exec -T db psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "
            SELECT
                COUNT(*) as total_connections,
                COUNT(*) FILTER (WHERE state = 'active') as active_connections
            FROM pg_stat_activity;
        "
    else
        log_warn "Could not retrieve database metrics"
    fi
}

# Database backup
backup_database() {
    log_info "💾 Creating database backup..."

    local backup_dir="$PROJECT_ROOT/backups"
    local timestamp=$(date +%Y%m%d_%H%M%S)
    local backup_file="$backup_dir/db_backup_${timestamp}.sql"

    mkdir -p "$backup_dir"

    if docker-compose -f "$COMPOSE_FILE" exec -T db pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > "$backup_file"; then
        log_info "✅ Backup created: $backup_file"
        log_info "Size: $(du -h "$backup_file" | cut -f1)"
    else
        log_error "Backup failed"
        exit 1
    fi

    # Compress backup
    if gzip "$backup_file"; then
        log_info "✅ Backup compressed: ${backup_file}.gz"
    fi
}

# Database restore
restore_database() {
    local backup_file="${1:-}"

    if [[ -z "$backup_file" ]] || [[ ! -f "$backup_file" ]]; then
        log_error "Backup file not specified or not found: $backup_file"
        exit 1
    fi

    log_warn "⚠️  This will overwrite the current database!"
    read -p "Are you sure? (yes/no): " -r
    if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
        log_info "Restore cancelled"
        exit 0
    fi

    log_info "🔄 Restoring database from: $backup_file"

    # Decompress if needed
    if [[ "$backup_file" == *.gz ]]; then
        gunzip -c "$backup_file" | docker-compose -f "$COMPOSE_FILE" exec -T db psql -U "$POSTGRES_USER" "$POSTGRES_DB"
    else
        cat "$backup_file" | docker-compose -f "$COMPOSE_FILE" exec -T db psql -U "$POSTGRES_USER" "$POSTGRES_DB"
    fi

    log_info "✅ Database restored successfully"
}

# Cleanup
cleanup() {
    log_info "🧹 Starting cleanup process..."

    # Clean Docker resources
    log_info "Cleaning unused Docker resources..."
    docker system prune -f

    # Clean old logs
    log_info "Cleaning old logs..."
    find "$PROJECT_ROOT/logs" -name "*.log" -mtime +30 -delete 2>/dev/null || true

    # Clean old backups (keep last 30 days)
    log_info "Cleaning old backups..."
    find "$PROJECT_ROOT/backups" -name "db_backup_*.sql*" -mtime +30 -delete 2>/dev/null || true

    # Clean npm cache
    log_info "Cleaning package manager cache..."
    docker-compose -f "$COMPOSE_FILE" exec -T backend npm cache clean --force 2>/dev/null || true
    docker-compose -f "$COMPOSE_FILE" exec -T frontend npm cache clean --force 2>/dev/null || true

    log_info "✅ Cleanup completed"
}

# Update images
update_images() {
    log_info "🔄 Updating service images..."

    # Pull latest images
    docker-compose -f "$COMPOSE_FILE" pull

    # Restart services
    docker-compose -f "$COMPOSE_FILE" up -d

    log_info "✅ Images updated and services restarted"
}

# Restart services
restart_services() {
    local service="${1:-}"

    if [[ -n "$service" ]]; then
        log_info "🔄 Restarting service: $service"
        docker-compose -f "$COMPOSE_FILE" restart "$service"
    else
        log_info "🔄 Restarting all services..."
        docker-compose -f "$COMPOSE_FILE" restart
    fi

    log_info "✅ Services restarted"
}

# Scale services
scale_services() {
    local service="$1"
    local replicas="$2"

    log_info "📈 Scaling $service to $replicas replicas..."
    docker-compose -f "$COMPOSE_FILE" up -d --scale "$service=$replicas"
    log_info "✅ Service scaled successfully"
}

# Parse arguments
parse_args() {
    COMMAND=""
    SERVICE=""
    FOLLOW_LOGS=false
    LOG_LINES=100
    BACKUP_FILE=""
    REPLICAS=""

    while [[ $# -gt 0 ]]; do
        case $1 in
            health|status|logs|metrics|backup|restore|cleanup|update|restart|scale)
                COMMAND="$1"
                shift
                ;;
            --service)
                SERVICE="$2"
                shift 2
                ;;
            --follow)
                FOLLOW_LOGS=true
                shift
                ;;
            --lines)
                LOG_LINES="$2"
                shift 2
                ;;
            --backup-file)
                BACKUP_FILE="$2"
                shift 2
                ;;
            --replicas)
                REPLICAS="$2"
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

    if [[ -z "$COMMAND" ]]; then
        log_error "Command not specified"
        show_help
        exit 1
    fi
}

# Main function
main() {
    parse_args "$@"

    case "$COMMAND" in
        health)
            check_health
            ;;
        status)
            show_status "$SERVICE"
            ;;
        logs)
            show_logs "$SERVICE" "$FOLLOW_LOGS" "$LOG_LINES"
            ;;
        metrics)
            show_metrics
            ;;
        backup)
            backup_database
            ;;
        restore)
            restore_database "$BACKUP_FILE"
            ;;
        cleanup)
            cleanup
            ;;
        update)
            update_images
            ;;
        restart)
            restart_services "$SERVICE"
            ;;
        scale)
            if [[ -z "$SERVICE" ]] || [[ -z "$REPLICAS" ]]; then
                log_error "Scale command requires --service and --replicas"
                exit 1
            fi
            scale_services "$SERVICE" "$REPLICAS"
            ;;
        *)
            log_error "Unknown command: $COMMAND"
            exit 1
            ;;
    esac
}

# Execute
main "$@"