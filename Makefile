PYTHON = poetry run python
PORT = 8000

.PHONY: help install run

help:
	@echo "Comandos disponíveis:"
	@echo "  make install  - Instala as dependências usando Poetry"
	@echo "  make run      - Roda o servidor localmente"

install:
	cd backend && poetry install

run:
	cd backend && poetry run uvicorn main:app --reload --port $(PORT)

.PHONY: up down build logs ps

up:
	docker compose up -d

down:
	docker compose down

build:
	docker compose build

logs:
	docker compose logs -f

ps:
	docker compose ps

.PHONY: help install run test up down build logs ps

test:
	cd backend && poetry run pytest -v