#!/bin/bash
# ─── MySQL Setup for Portfolio Backend ────────────────────────────
# Creates the database and dedicated user with proper permissions.
# Supports both local MySQL and Docker MySQL.
# ───────────────────────────────────────────────────────────────────

set -euo pipefail

# Default values (overridable via environment)
MYSQL_ROOT_PASS="${MYSQL_ROOT_PASSWORD:-}"
MYSQL_HOST="${MYSQL_HOST:-127.0.0.1}"
MYSQL_PORT="${MYSQL_PORT:-3306}"
DB_NAME="${MYSQL_DATABASE:-portfolio}"
DB_USER="${MYSQL_USER:-portfolio}"
DB_PASS="${MYSQL_PASSWORD:-portfolio}"

echo "🚀 Portfolio MySQL Setup"
echo "━━━━━━━━━━━━━━━━━━━━━━━━"
echo " Host:     ${MYSQL_HOST}:${MYSQL_PORT}"
echo " Database: ${DB_NAME}"
echo " User:     ${DB_USER}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━"

# Detect if Docker is being used
if docker ps --format '{{.Names}}' 2>/dev/null | grep -q 'portfolio-mysql'; then
    echo "→ Detected Docker MySQL container"
    docker exec -i portfolio-mysql mysql -u root -p"${MYSQL_ROOT_PASS}" <<SQL
CREATE DATABASE IF NOT EXISTS ${DB_NAME}
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS '${DB_USER}'@'%' IDENTIFIED BY '${DB_PASS}';
CREATE USER IF NOT EXISTS '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS}';

GRANT ALL PRIVILEGES ON ${DB_NAME}.* TO '${DB_USER}'@'%';
GRANT ALL PRIVILEGES ON ${DB_NAME}.* TO '${DB_USER}'@'localhost';
FLUSH PRIVILEGES;
SQL
else
    # Local MySQL
    MYSQL_CMD="mysql -u root -h ${MYSQL_HOST}"
    if [ -n "${MYSQL_ROOT_PASS}" ]; then
        MYSQL_CMD="mysql -u root -h ${MYSQL_HOST} -p${MYSQL_ROOT_PASS}"
    fi

    echo "→ Connecting to local MySQL..."
    ${MYSQL_CMD} <<SQL
CREATE DATABASE IF NOT EXISTS ${DB_NAME}
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS '${DB_USER}'@'%' IDENTIFIED BY '${DB_PASS}';
CREATE USER IF NOT EXISTS '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS}';

GRANT ALL PRIVILEGES ON ${DB_NAME}.* TO '${DB_USER}'@'%';
GRANT ALL PRIVILEGES ON ${DB_NAME}.* TO '${DB_USER}'@'localhost';
FLUSH PRIVILEGES;
SQL
fi

echo "✅ Database '${DB_NAME}' and user '${DB_USER}' created successfully!"
echo ""
echo "You can now run the backend:"
echo "  cd java-backend && bash start.sh"
