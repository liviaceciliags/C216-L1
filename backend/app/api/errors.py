from fastapi import Request
from fastapi.responses import JSONResponse

from app.services.item import ItemNotFoundError


def item_not_found_handler(request: Request, error: ItemNotFoundError):
    return JSONResponse(status_code=404, content={"detail": str(error)})
