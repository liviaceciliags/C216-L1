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