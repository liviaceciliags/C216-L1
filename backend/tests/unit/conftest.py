from types import SimpleNamespace

import pytest

from app.services.item import ItemService


class FakeItemRepository:
    """Dublê para testar o serviço sem abrir conexão de banco."""

    def __init__(self):
        self.items = {}
        self.next_id = 1

    def list_items(self, offset, limit):
        return list(self.items.values())[offset : offset + limit]

    def get_item(self, item_id):
        return self.items.get(item_id)

    def create_item(self, values):
        item = SimpleNamespace(id=self.next_id, **values)
        self.items[item.id] = item
        self.next_id += 1
        return item

    def update_item(self, item, values):
        for field, value in values.items():
            setattr(item, field, value)
        return item

    def delete_item(self, item):
        del self.items[item.id]


@pytest.fixture
def service():
    return ItemService(FakeItemRepository())
