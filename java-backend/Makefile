# ─── Portfolio Backend Makefile ────────────────────────────────────
# Common commands for development and production.
# ───────────────────────────────────────────────────────────────────

.PHONY: help setup-db mysql-start mysql-stop run build clean

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-15s\033[0m %s\n", $$1, $$2}'

setup-db: ## Create MySQL database and user
	bash scripts/setup-mysql.sh

mysql-start: ## Start MySQL via Docker Compose
	docker compose up -d mysql

mysql-stop: ## Stop MySQL
	docker compose down

build: ## Build the project
	mvn package -DskipTests

run: ## Start the backend (build first if needed)
	bash start.sh

run-quick: ## Start without rebuilding JAR
	bash start.sh --no-build

clean: ## Clean build artifacts
	mvn clean
	rm -rf target
