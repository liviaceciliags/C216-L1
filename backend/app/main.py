from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import sessionmaker

from app.api.errors import duplicate_item_handler, item_not_found_handler
from app.api.routes.items import router as items_router
from app.core.config import get_cors_origins, get_database_url
from app.database.session import build_engine
from app.repositories.item import DuplicateItemError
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
        exception_handlers={
            ItemNotFoundError: item_not_found_handler,
            DuplicateItemError: duplicate_item_handler,
        },
        lifespan=lifespan,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=get_cors_origins(),
        allow_credentials=False,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )
    app.include_router(items_router)
    return app


app = create_app()
