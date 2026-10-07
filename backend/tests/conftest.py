import pytest
from app.main import create_app
from app.services.item import ItemService
from fastapi.testclient import TestClient


@pytest.fixture
def service():
    return ItemService()


@pytest.fixture
def client():
    with TestClient(create_app()) as test_client:
        yield test_client


@pytest.fixture
def created_item(client):
    response = client.post(
        "/items", json={"name": "Livro", "description": "Sistemas Distribuídos"}
    )
    assert response.status_code == 201
    return response.json()
