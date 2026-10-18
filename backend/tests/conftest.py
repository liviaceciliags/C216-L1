import pytest


@pytest.fixture
def created_item(client):
    response = client.post(
        "/items", json={"name": "Livro", "description": "Sistemas Distribuídos"}
    )
    assert response.status_code == 201
    return response.json()
