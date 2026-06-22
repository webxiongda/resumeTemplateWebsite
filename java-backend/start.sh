#!/bin/bash
# ─── Portfolio Backend Starter (MySQL + Docker) ───────────────────
# Usage:
#   bash start.sh              # Build & run (dev profile)
#   bash start.sh prod         # Production mode
#   bash start.sh --db-only    # Start MySQL only
#   bash start.sh --no-db      # Skip Docker, use existing MySQL
#   bash start.sh --no-build   # Skip Maven build, run existing JAR
#
# Requirements: Java 21+, Maven 3.8+, Docker Desktop (for MySQL)
# ───────────────────────────────────────────────────────────────────

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

# ── Colors ────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; CYAN='\033[0;36m'; NC='\033[0m'
info()  { echo -e "${CYAN}→${NC} $1"; }
ok()    { echo -e "${GREEN}✓${NC} $1"; }
err()   { echo -e "${RED}✗${NC} $1"; }

# ── Parse flags ───────────────────────────────────────────────────
FLAG_DB=true
FLAG_BUILD=true
PROFILE="dev"

for arg in "$@"; do
  case "$arg" in
    --no-db)    FLAG_DB=false    ;;
    --no-build) FLAG_BUILD=false ;;
    --db-only)  FLAG_DB=true; FLAG_BUILD=false ;;
    prod)       PROFILE="prod";;
    dev)        PROFILE="dev"   ;;
  esac
done

# ── 1. Load environment ───────────────────────────────────────────
if [ -f "${PROJECT_DIR}/.env" ]; then
  info "Loading environment from parent .env"
  set -a; source "${PROJECT_DIR}/.env"; set +a
fi
if [ -f "${SCRIPT_DIR}/.env" ]; then
  info "Loading environment from java-backend/.env"
  set -a; source "${SCRIPT_DIR}/.env"; set +a
fi

export MYSQL_HOST="${MYSQL_HOST:-127.0.0.1}"
export MYSQL_PORT="${MYSQL_PORT:-3306}"
export MYSQL_DATABASE="${MYSQL_DATABASE:-portfolio}"
export MYSQL_USER="${MYSQL_USER:-portfolio}"
export MYSQL_PASSWORD="${MYSQL_PASSWORD:-portfolio}"

# ── 2. Start MySQL ────────────────────────────────────────────────
start_mysql() {
  if command -v mysql &>/dev/null && mysqladmin ping -h "${MYSQL_HOST}" --silent 2>/dev/null; then
    ok "MySQL is already running at ${MYSQL_HOST}:${MYSQL_PORT}"
    return 0
  fi

  if docker ps --format '{{.Names}}' 2>/dev/null | grep -q 'portfolio-mysql'; then
    ok "MySQL is already running (Docker container: portfolio-mysql)"
    return 0
  fi

  if command -v docker &>/dev/null; then
    info "Starting MySQL 8.0 via Docker Compose..."
    cd "${SCRIPT_DIR}"
    docker compose up -d mysql
    info "Waiting for MySQL to be ready..."
    for i in $(seq 1 30); do
      if docker exec portfolio-mysql mysqladmin ping -h localhost --silent 2>/dev/null; then
        ok "MySQL is ready!"
        # Create database and user
        docker exec portfolio-mysql mysql -u root -p"${MYSQL_PASSWORD}" -e \
          "CREATE DATABASE IF NOT EXISTS ${MYSQL_DATABASE} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>/dev/null || true
        return 0
      fi
      sleep 2
    done
    err "MySQL failed to start. Check: docker compose logs mysql"
    return 1
  fi

  err "MySQL not found. Install MySQL or use Docker:"
  err "  → https://hub.docker.com/_/mysql"
  return 1
}

# ── 3. Build ──────────────────────────────────────────────────────
build_jar() {
  info "Building JAR with Maven..."
  cd "${SCRIPT_DIR}"
  mvn package -DskipTests -q
  ok "JAR built: target/portfolio-backend-1.0.0.jar"
}

# ── 4. Run ────────────────────────────────────────────────────────
run_backend() {
  info "Starting Portfolio Backend on http://localhost:8080 (profile: ${PROFILE})"

  # Copy JAR to clean path (avoids non-ASCII path decoding issue with Java)
  CLEAN_DIR="/tmp/portfolio-java-$(whoami)"
  mkdir -p "${CLEAN_DIR}"
  cp "${SCRIPT_DIR}/target/portfolio-backend-1.0.0.jar" "${CLEAN_DIR}/portfolio-backend.jar"

  echo "  Database: mysql://${MYSQL_HOST}:${MYSQL_PORT}/${MYSQL_DATABASE}"
  echo "  User:     ${MYSQL_USER}"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

  java \
    -Dspring.profiles.active="${PROFILE}" \
    -jar "${CLEAN_DIR}/portfolio-backend.jar"
}

# ── Main ──────────────────────────────────────────────────────────
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Portfolio Backend"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if ${FLAG_DB}; then
  start_mysql
fi

if ${FLAG_BUILD}; then
  build_jar
fi

if ! ${FLAG_DB} && ! ${FLAG_BUILD}; then
  # --db-only mode: just start MySQL, don't run backend
  info "MySQL is running. Use 'bash start.sh' to start the backend."
  exit 0
fi

run_backend
