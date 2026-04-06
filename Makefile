.PHONY: build up up-build up-local up-api down logs logs-backend logs-frontend test clean download-model pull-vlm

# Build
build:
	docker compose build

# Run (API mode - no Ollama)
up:
	docker compose up -d

up-build:
	docker compose up -d --build

# Run (Local mode - with Ollama sidecar)
up-local:
	docker compose -f docker-compose.yml -f docker-compose.local.yml up -d

up-local-build:
	docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build

# Run (API mode only)
up-api:
	CRASH_VLM_MODE=gemini docker compose up -d

# Stop
down:
	docker compose down

down-local:
	docker compose -f docker-compose.yml -f docker-compose.local.yml down

# Logs
logs:
	docker compose logs -f

logs-backend:
	docker compose logs -f backend

logs-frontend:
	docker compose logs -f frontend

logs-ollama:
	docker compose -f docker-compose.yml -f docker-compose.local.yml logs -f ollama

# Test
test:
	docker compose exec backend pytest -v

# Model management
download-model:
	docker compose exec backend python /app/scripts/download_model.py

pull-vlm:
	docker compose -f docker-compose.yml -f docker-compose.local.yml exec ollama ollama pull qwen2.5vl:7b

# Clean
clean:
	docker compose down -v --rmi local
