import pytest


def test_create_and_get(client, created_item):
    assert created_item == {
        "id": 1,
        "name": "Livro",
        "description": "Sistemas Distribuídos",
    }
    response = client.get(f"/items/{created_item['id']}")
    assert response.status_code == 200
    assert response.json() == created_item


def test_list_and_pagination(client, created_item):
    response = client.get("/items")
    assert response.status_code == 200
    assert response.json() == [created_item]
    second = client.post("/items", json={"name": "Caderno"}).json()
    response = client.get("/items?offset=1&limit=1")
    assert response.status_code == 200
    assert response.json() == [second]
    assert client.get("/items?offset=2").json() == []


def test_empty_list(client):
    response = client.get("/items")
    assert response.status_code == 200
    assert response.json() == []


def test_put_replaces(client, created_item):
    path = f"/items/{created_item['id']}"
    response = client.put(path, json={"name": "Novo livro"})
    assert response.status_code == 200
    assert response.json() == {
        "id": created_item["id"],
        "name": "Novo livro",
        "description": None,
    }
    assert client.get(path).json() == response.json()


def test_patch_preserves_and_clears(client, created_item):
    path = f"/items/{created_item['id']}"
    response = client.patch(path, json={"name": "Novo livro"})
    assert response.status_code == 200
    assert response.json()["description"] == created_item["description"]
    response = client.patch(path, json={"description": None})
    assert response.status_code == 200
    assert response.json()["name"] == "Novo livro"
    assert response.json()["description"] is None
    assert client.get(path).json() == response.json()


def test_delete(client, created_item):
    path = f"/items/{created_item['id']}"
    response = client.delete(path)
    assert response.status_code == 204
    assert response.content == b""
    assert client.get(path).status_code == 404
    assert client.get("/items").json() == []


@pytest.mark.parametrize(
    "method, body",
    [
        ("get", None),
        ("put", {"name": "A"}),
        ("patch", {"name": "A"}),
        ("delete", None),
    ],
)
def test_missing_item(client, method, body):
    kwargs = {"json": body} if body is not None else {}
    response = client.request(method, "/items/999", **kwargs)
    assert response.status_code == 404
    assert response.json() == {"detail": "Item não encontrado"}


@pytest.mark.parametrize(
    "body",
    [
        {},
        {"name": ""},
        {"name": "   "},
        {"name": None},
        {"name": "a" * 101},
        {"name": "A", "description": "a" * 501},
        {"name": "A", "unknown": True},
    ],
)
@pytest.mark.parametrize("method", ["post", "put"])
def test_invalid_create_or_replace(client, created_item, method, body):
    path = "/items" if method == "post" else f"/items/{created_item['id']}"
    assert client.request(method, path, json=body).status_code == 422
    assert client.get(f"/items/{created_item['id']}").json() == created_item


@pytest.mark.parametrize(
    "body",
    [
        {},
        {"name": None},
        {"name": " "},
        {"unknown": True},
        {"description": "a" * 501},
    ],
)
def test_invalid_patch(client, created_item, body):
    path = f"/items/{created_item['id']}"
    assert client.patch(path, json=body).status_code == 422
    assert client.get(path).json() == created_item


@pytest.mark.parametrize("item_id", ["abc", "0", "-1"])
@pytest.mark.parametrize(
    "method, body",
    [
        ("get", None),
        ("put", {"name": "A"}),
        ("patch", {"name": "A"}),
        ("delete", None),
    ],
)
def test_invalid_path(client, method, body, item_id):
    kwargs = {"json": body} if body is not None else {}
    assert client.request(method, f"/items/{item_id}", **kwargs).status_code == 422


@pytest.mark.parametrize(
    "query", ["offset=-1", "limit=0", "limit=101", "limit=abc", "offset=abc"]
)
def test_invalid_query(client, query):
    assert client.get(f"/items?{query}").status_code == 422


def test_docs_and_openapi(client):
    assert client.get("/docs").status_code == 200
    response = client.get("/openapi.json")
    assert response.status_code == 200
    paths = response.json()["paths"]
    assert set(paths["/items"]) == {"get", "post"}
    assert set(paths["/items/{item_id}"]) == {"get", "put", "patch", "delete"}
