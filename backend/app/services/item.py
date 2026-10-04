from threading import Lock

from app.schemas.item import ItemCreate, ItemRead, ItemUpdate


class ItemNotFoundError(Exception):
    pass


class ItemService:
    """Gerencia itens em memória; cada instância tem seu próprio estado."""

    def __init__(self):
        self._items: dict[int, ItemRead] = {}
        self._next_id = 1
        self._lock = Lock()

    def _find(self, item_id: int) -> ItemRead:
        if item_id not in self._items:
            raise ItemNotFoundError("Item não encontrado")
        return self._items[item_id]

    def list_items(self, offset: int = 0, limit: int = 10) -> list[ItemRead]:
        with self._lock:
            return [
                item.model_copy(deep=True)
                for item in list(self._items.values())[offset : offset + limit]
            ]

    def get_item(self, item_id: int) -> ItemRead:
        with self._lock:
            return self._find(item_id).model_copy(deep=True)

    def create_item(self, data: ItemCreate) -> ItemRead:
        with self._lock:
            item = ItemRead(id=self._next_id, **data.model_dump())
            self._items[item.id] = item
            self._next_id += 1
            return item.model_copy(deep=True)

    def replace_item(self, item_id: int, data: ItemCreate) -> ItemRead:
        with self._lock:
            self._find(item_id)
            item = ItemRead(id=item_id, **data.model_dump())
            self._items[item_id] = item
            return item.model_copy(deep=True)

    def update_item(self, item_id: int, data: ItemUpdate) -> ItemRead:
        with self._lock:
            current = self._find(item_id).model_dump()
            current.update(data.model_dump(exclude_unset=True))
            item = ItemRead.model_validate(current)
            self._items[item_id] = item
            return item.model_copy(deep=True)

    def delete_item(self, item_id: int) -> None:
        with self._lock:
            self._find(item_id)
            del self._items[item_id]
