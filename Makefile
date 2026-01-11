.PHONY: up down logs restart rebuild clean

# Start all services
up:
	docker-compose up -d

# Stop all services
down:
	docker-compose down

# View logs
logs:
	docker-compose logs -f

# Restart services
restart:
	docker-compose restart

# Rebuild and restart
rebuild:
	docker-compose up -d --build

# Clean everything (including volumes)
clean:
	docker-compose down -v
	docker system prune -f

# Check service status
status:
	docker-compose ps

# Backend logs only
logs-backend:
	docker-compose logs -f backend

# Bot logs only
logs-bot:
	docker-compose logs -f bot

# Mini App logs only
logs-miniapp:
	docker-compose logs -f miniapp

# Database logs only
logs-db:
	docker-compose logs -f postgres

# Health check
health:
	@echo "Checking backend health..."
	@curl -s http://localhost:3000/health || echo "Backend not responding"
	@echo "\nService status:"
	@docker-compose ps
