import os
from pathlib import Path
from uuid import uuid4

import pytest
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url

from alembic import command
from app.database.session import build_engine
from app.main import create_app


def migration_config(connection) -> Config:
    path = Path(__file__).resolve().parents[2] / "alembic.ini"
    config = Config(str(path))
    config.attributes["connection"] = connection
    return config


@pytest.fixture
def database_url(tmp_path):
    """PostgreSQL: schema exclusivo; sem TEST_DATABASE_URL: SQLite temporário."""
    value = os.getenv("TEST_DATABASE_URL")
    if value is None:
        yield f"sqlite:///{(tmp_path / 'test.db').as_posix()}"
        return

    url = make_url(value)
    if url.get_backend_name() != "postgresql":
        raise ValueError("TEST_DATABASE_URL deve apontar para PostgreSQL")

    schema = "test_" + uuid4().hex
    admin_engine = create_engine(url)
    with admin_engine.begin() as connection:
        connection.execute(text(f'CREATE SCHEMA "{schema}"'))
    try:
        test_url = url.update_query_dict({"options": f"-csearch_path={schema}"})
        yield test_url.render_as_string(hide_password=False)
    finally:
        with admin_engine.begin() as connection:
            connection.execute(text(f'DROP SCHEMA "{schema}" CASCADE'))
        admin_engine.dispose()


@pytest.fixture
def migrated_database(database_url):
    engine = build_engine(database_url)
    try:
        with engine.connect() as connection:
            command.upgrade(migration_config(connection), "head")
        yield database_url
    finally:
        engine.dispose()


@pytest.fixture
def client(migrated_database):
    with TestClient(create_app(migrated_database)) as test_client:
        yield test_client
