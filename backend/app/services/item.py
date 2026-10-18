from app.repositories.item import ItemRepository
from app.schemas.item import ItemCreate, ItemRead, ItemUpdate


class ItemNotFoundError(Exception):
    pass


class ItemService:
    """Coordena as operações de itens através do repository."""

    def __init__(self, repository: ItemRepository):
        self.repository = repository

    def _find(self, item_id: int):
        item = self.repository.get_item(item_id)
        if item is None:
            raise ItemNotFoundError("Item não encontrado")
        return item

    def list_items(self, offset: int = 0, limit: int = 10) -> list[ItemRead]:
        return [
            ItemRead.model_validate(item)
            for item in self.repository.list_items(offset, limit)
        ]

    def get_item(self, item_id: int) -> ItemRead:
        return ItemRead.model_validate(self._find(item_id))

    def create_item(self, data: ItemCreate) -> ItemRead:
        item = self.repository.create_item(data.model_dump())
        return ItemRead.model_validate(item)

    def replace_item(self, item_id: int, data: ItemCreate) -> ItemRead:
        item = self.repository.update_item(self._find(item_id), data.model_dump())
        return ItemRead.model_validate(item)

    def update_item(self, item_id: int, data: ItemUpdate) -> ItemRead:
        item = self.repository.update_item(
            self._find(item_id), data.model_dump(exclude_unset=True)
        )
        return ItemRead.model_validate(item)

    def delete_item(self, item_id: int) -> None:
        self.repository.delete_item(self._find(item_id))
