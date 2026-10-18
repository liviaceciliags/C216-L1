from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.item import Item


class ItemRepository:
    def __init__(self, session: Session):
        self.session = session

    def list_items(self, offset: int, limit: int) -> list[Item]:
        statement = select(Item).order_by(Item.id).offset(offset).limit(limit)
        return list(self.session.scalars(statement))

    def get_item(self, item_id: int) -> Item | None:
        return self.session.get(Item, item_id)

    def create_item(self, values: dict) -> Item:
        item = Item(**values)
        self.session.add(item)
        self.session.commit()
        self.session.refresh(item)
        return item

    def update_item(self, item: Item, values: dict) -> Item:
        for field, value in values.items():
            setattr(item, field, value)
        self.session.commit()
        self.session.refresh(item)
        return item

    def delete_item(self, item: Item) -> None:
        self.session.delete(item)
        self.session.commit()
