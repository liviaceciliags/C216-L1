import pytest
from pydantic import ValidationError

from app.schemas.item import ItemCreate, ItemUpdate
from app.services.item import ItemNotFoundError


def test_create_and_get(service):
    item = service.create_item(ItemCreate(name="Livro"))
    assert item.id == 1
    assert service.get_item(item.id) == item


def test_list_pagination(service):
    for name in ["A", "B", "C"]:
        service.create_item(ItemCreate(name=name))
    assert [item.name for item in service.list_items(offset=1, limit=1)] == ["B"]


def test_put_replaces_optional_description(service):
    item = service.create_item(ItemCreate(name="A", description="Descrição"))
    result = service.replace_item(item.id, ItemCreate(name="B"))
    assert result.name == "B"
    assert result.description is None
    assert result.id == item.id


def test_patch_preserves_omitted_and_clears_explicit_null(service):
    item = service.create_item(ItemCreate(name="A", description="Descrição"))
    result = service.update_item(item.id, ItemUpdate(name="B"))
    assert result.description == "Descrição"
    result = service.update_item(item.id, ItemUpdate(description=None))
    assert result.name == "B"
    assert result.description is None


def test_delete_does_not_reuse_id(service):
    item = service.create_item(ItemCreate(name="A"))
    service.delete_item(item.id)
    assert service.list_items() == []
    assert service.create_item(ItemCreate(name="B")).id == 2


@pytest.mark.parametrize("operation", ["get", "replace", "update", "delete"])
def test_missing_item(service, operation):
    with pytest.raises(ItemNotFoundError, match="Item não encontrado"):
        if operation == "get":
            service.get_item(999)
        elif operation == "replace":
            service.replace_item(999, ItemCreate(name="A"))
        elif operation == "update":
            service.update_item(999, ItemUpdate(name="A"))
        else:
            service.delete_item(999)


def test_returned_item_does_not_mutate_storage(service):
    item = service.create_item(ItemCreate(name="A"))
    item.name = "Modificado"
    assert service.get_item(item.id).name == "A"


@pytest.mark.parametrize("name", ["", "   ", "a" * 101, None])
def test_invalid_name(name):
    with pytest.raises(ValidationError):
        ItemCreate(name=name)


@pytest.mark.parametrize("data", [{}, {"name": None}, {"name": " "}])
def test_invalid_patch(data):
    with pytest.raises(ValidationError):
        ItemUpdate(**data)
