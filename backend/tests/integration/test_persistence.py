import pytest
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import inspect, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from alembic import command
from app.database.session import build_engine
from app.main import create_app
from app.models import Item
from app.repositories.item import ItemRepository


def migration_config(connection):
    from pathlib import Path

    config = Config(str(Path(__file__).resolve().parents[2] / "alembic.ini"))
    config.attributes["connection"] = connection
    return config


def test_data_survives_application_restart(migrated_database):
    with TestClient(create_app(migrated_database)) as client:
        response = client.post("/items", json={"name": "Persistente"})
        assert response.status_code == 201
        item = response.json()

    # Nova aplicação, engine e sessões; apenas a URL do banco é reutilizada.
    with TestClient(create_app(migrated_database)) as restarted_client:
        response = restarted_client.get(f"/items/{item['id']}")
        assert response.status_code == 200
        assert response.json() == item


def test_api_writes_to_database(client, migrated_database, created_item):
    engine = build_engine(migrated_database)
    try:
        with Session(engine) as session:
            item = session.get(Item, created_item["id"])
            assert item.name == created_item["name"]
            assert item.description == created_item["description"]

        path = f"/items/{created_item['id']}"
        assert client.patch(path, json={"name": "Atualizado"}).status_code == 200
        with Session(engine) as session:
            assert session.get(Item, created_item["id"]).name == "Atualizado"

        assert client.delete(path).status_code == 204
        with Session(engine) as session:
            assert session.get(Item, created_item["id"]) is None
    finally:
        engine.dispose()


def test_repository_commit_and_rollback(migrated_database):
    engine = build_engine(migrated_database)
    try:
        with Session(engine) as session:
            repository = ItemRepository(session)
            saved = repository.create_item({"name": "Salvo", "description": None})
            saved_id = saved.id

        with Session(engine) as session:
            assert session.get(Item, saved_id).name == "Salvo"
            session.add(Item(name="", description=None))
            with pytest.raises(IntegrityError):
                session.commit()
            session.rollback()
            assert len(list(session.scalars(select(Item)))) == 1
    finally:
        engine.dispose()


def test_migrations_upgrade_downgrade_and_model_consistency(database_url):
    engine = build_engine(database_url)
    try:
        with engine.connect() as connection:
            config = migration_config(connection)
            command.upgrade(config, "head")
            assert "items" in inspect(connection).get_table_names()
            assert (
                connection.scalar(text("SELECT version_num FROM alembic_version"))
                == "0001"
            )
            command.check(config)
            connection.commit()

            command.downgrade(config, "base")
            assert "items" not in inspect(connection).get_table_names()
            connection.commit()

            command.upgrade(config, "head")
            assert "items" in inspect(connection).get_table_names()
    finally:
        engine.dispose()
