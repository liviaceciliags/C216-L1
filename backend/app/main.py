from contextlib import asynccontextmanager

from fastapi import FastAPI
from sqlalchemy.orm import sessionmaker

from app.api.errors import item_not_found_handler
from app.api.routes.items import router as items_router
from app.core.config import get_database_url
from app.database.session import build_engine
from app.services.item import ItemNotFoundError


def create_app(database_url: str | None = None) -> FastAPI:
    @asynccontextmanager
    async def lifespan(app: FastAPI):
        engine = build_engine(database_url or get_database_url())
        app.state.session_factory = sessionmaker(
            bind=engine, autoflush=False, expire_on_commit=False
        )
        try:
            yield
        finally:
            engine.dispose()

    app = FastAPI(
        title="C216 L1 - API de itens",
        version="0.1.0",
        exception_handlers={ItemNotFoundError: item_not_found_handler},
        lifespan=lifespan,
    )
    app.include_router(items_router)
    return app


app = create_app()
