POETRY ?= poetry
PORT ?= 8000

.PHONY: help install run test test-unit test-integration up down build logs ps

help:
	@echo "Comandos disponíveis:"
	@echo "  make install           - Instala dependências com Poetry"
	@echo "  make run               - Executa a API (PORT=8000)"
	@echo "  make test              - Executa todos os testes"
	@echo "  make test-unit         - Executa os testes unitários"
	@echo "  make test-integration  - Executa os testes de integração"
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
