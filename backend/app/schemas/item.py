from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, model_validator

ItemName = Annotated[str, Field(min_length=1, max_length=100)]
ItemDescription = Annotated[str, Field(max_length=500)]


class ItemCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    name: ItemName
    description: ItemDescription | None = None


class ItemUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    name: ItemName | None = None
    description: ItemDescription | None = None

    @model_validator(mode="after")
    def validate_update(self):
        if not self.model_fields_set:
            raise ValueError("Informe pelo menos um campo para atualizar")
        if "name" in self.model_fields_set and self.name is None:
            raise ValueError("O nome não pode ser nulo")
        return self


class ItemRead(ItemCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
