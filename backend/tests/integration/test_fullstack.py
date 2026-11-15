import pytest


@pytest.mark.parametrize(
    "origin,allowed",
    [("http://localhost:5173", True), ("https://unknown.example", False)],
)
def test_cors(client, origin, allowed):
    response = client.options(
        "/items/",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )
    assert response.status_code == (200 if allowed else 400)
    assert (response.headers.get("access-control-allow-origin") == origin) == allowed


def test_duplicate_and_trailing_slash(client):
    assert (
        client.post(
            "/items/", json={"name": "Livro"}, follow_redirects=False
        ).status_code
        == 201
    )
    response = client.post("/items/", json={"name": "Livro"})
    assert response.status_code == 409
    assert response.json()["detail"] == "Já existe um item com esse nome"
    assert len(client.get("/items/", follow_redirects=False).json()) == 1
    assert client.post("/items/", json={"name": "Outro"}).status_code == 201


def test_update_cannot_duplicate(client):
    first = client.post("/items/", json={"name": "A"}).json()
    second = client.post("/items/", json={"name": "B"}).json()
    assert client.patch(f"/items/{second['id']}", json={"name": "A"}).status_code == 409
    assert client.get(f"/items/{second['id']}").json()["name"] == "B"
    assert client.put(f"/items/{first['id']}", json={"name": "A"}).status_code == 200
