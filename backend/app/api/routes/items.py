from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query, Response, status

from app.api.dependencies import get_item_service
from app.schemas.item import ItemCreate, ItemRead, ItemUpdate
from app.services.item import ItemService

router = APIRouter(prefix="/items", tags=["Items"])
Service = Annotated[ItemService, Depends(get_item_service)]
ItemId = Annotated[int, Path(gt=0)]


@router.get("", response_model=list[ItemRead])
@router.get("/", response_model=list[ItemRead], include_in_schema=False)
def list_items(
    service: Service,
    offset: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 10,
):
    return service.list_items(offset=offset, limit=limit)


@router.get("/{item_id}", response_model=ItemRead)
def get_item(item_id: ItemId, service: Service):
    return service.get_item(item_id)


@router.post("", response_model=ItemRead, status_code=status.HTTP_201_CREATED)
@router.post(
    "/",
    response_model=ItemRead,
    status_code=status.HTTP_201_CREATED,
    include_in_schema=False,
)
def create_item(data: ItemCreate, service: Service):
    return service.create_item(data)


@router.put("/{item_id}", response_model=ItemRead)
def replace_item(item_id: ItemId, data: ItemCreate, service: Service):
    return service.replace_item(item_id, data)


@router.patch("/{item_id}", response_model=ItemRead)
def update_item(item_id: ItemId, data: ItemUpdate, service: Service):
    return service.update_item(item_id, data)


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_item(item_id: ItemId, service: Service):
    service.delete_item(item_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
