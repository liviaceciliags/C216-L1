POETRY ?= poetry
PORT ?= 8000

.PHONY: help install run test test-unit test-integration lint format up up-build down build logs logs-api ps db-upgrade db-migration db-current db-history

help:
	@echo "Comandos disponíveis:"
	@echo "  make install           - Instala dependências com Poetry"
	@echo "  make run               - Executa a API (PORT=8000)"
	@echo "  make test              - Executa todos os testes"
	@echo "  make test-unit         - Executa os testes unitários"
	@echo "  make test-integration  - Executa os testes de integração"
	@echo "  make lint/format       - Verifica/formata o código com Ruff"
	@echo "  make up-build          - Constrói e inicia banco, migrations e API"
	@echo "  make logs-api          - Acompanha os logs da API"
	@echo "  make db-upgrade        - Aplica migrations usando DATABASE_URL"
	@echo "  make db-migration msg= - Gera uma migration para revisão"
	@echo "  make db-current        - Mostra a revisão aplicada ao banco"
	@echo "  make db-history        - Mostra o histórico de migrations"
	@echo "  make up/down           - Inicia/para os containers"
	@echo "  make build             - Constrói as imagens Docker"
	@echo "  make logs              - Acompanha os logs"
	@echo "  make ps                - Lista os containers"

install:
	cd backend && $(POETRY) install

run:
	cd backend && $(POETRY) run uvicorn app.main:app --reload --port $(PORT)

test:
	cd backend && $(POETRY) run pytest -v

test-unit:
	cd backend && $(POETRY) run pytest tests/unit -v

test-integration:
	cd backend && $(POETRY) run pytest tests/integration -v

lint:
	cd backend && $(POETRY) run ruff check app tests alembic
	cd backend && $(POETRY) run ruff format --check app tests alembic

format:
	cd backend && $(POETRY) run ruff check --select I --fix app tests alembic
	cd backend && $(POETRY) run ruff format app tests alembic

db-upgrade:
	cd backend && $(POETRY) run alembic upgrade head

db-migration:
	cd backend && $(POETRY) run alembic revision --autogenerate -m "$(msg)"

db-current:
	cd backend && $(POETRY) run alembic current

db-history:
	cd backend && $(POETRY) run alembic history

up:
	docker compose up -d

up-build:
	docker compose up --build -d

down:
	docker compose down

build:
	docker compose build

logs:
	docker compose logs -f

logs-api:
	docker compose logs -f api

ps:
	docker compose ps

.PHONY: frontend-install frontend-dev frontend-lint frontend-format frontend-check frontend-test frontend-test-e2e frontend-build check-all

frontend-install:
	npm --prefix frontend ci

frontend-dev:
	npm --prefix frontend run dev

frontend-lint:
	npm --prefix frontend run lint

frontend-format:
	npm --prefix frontend run format

frontend-check:
	npm --prefix frontend run check

frontend-test:
	npm --prefix frontend run test

frontend-test-e2e:
	npm --prefix frontend run test:e2e

frontend-build:
	npm --prefix frontend run build

check-all: lint test frontend-check frontend-test frontend-build e2e

.PHONY: e2e
e2e:
	node scripts/e2e.mjs
