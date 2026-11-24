.PHONY: help install test lint format run

help:
	@echo "install test lint format run"

install:
	cd backend && poetry install

test:
	cd backend && poetry run pytest

lint:
	cd backend && poetry run ruff check . && poetry run ruff format --check .

format:
	cd backend && poetry run ruff check --fix . && poetry run ruff format .

run:
	cd backend && poetry run uvicorn app.main:app --reload
