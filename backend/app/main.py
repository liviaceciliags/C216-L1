from fastapi import FastAPI

from app.api.errors import item_not_found_handler
from app.api.routes.items import router as items_router
from app.services.item import ItemNotFoundError, ItemService


def create_app() -> FastAPI:
    app = FastAPI(
        title="C216 L1 - API de itens",
        version="0.1.0",
        exception_handlers={ItemNotFoundError: item_not_found_handler},
    )
    app.state.item_service = ItemService()
    app.include_router(items_router)
    return app


app = create_app()
