from sqlalchemy.orm import Session

from app.core.errors import DomainError
from app.models.product import Product
from app.models.user import User
from app.repositories.products import ProductRepository
from app.repositories.reviews import ReviewRepository
from app.schemas.product import ProductInput, ProductRead


class ProductService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.repository = ProductRepository(db)

    def read(
        self,
        product: Product,
        producer_name: str | None = None,
        summary: tuple[float | None, int] | None = None,
    ) -> ProductRead:
        result = ProductRead.model_validate(product)
        producer = self.db.get(User, product.producer_id)
        result.producer_name = producer_name or producer.name
        result.producer_photo_url = producer.photo_url
        result.payment_methods = producer.payment_methods
        result.average_rating, result.review_count = (
            summary
            if summary is not None
            else ReviewRepository(self.db).summaries([product.id]).get(product.id, (None, 0))
        )
        return result

    def get_public(self, product_id: int) -> ProductRead:
        product = self.repository.get(product_id)
        if not product or not product.is_active:
            raise DomainError(404, "Produto não encontrado.")
        if not self.db.get(User, product.producer_id).is_active:
            raise DomainError(404, "Produto não encontrado.")
        return self.read(product)

    def owned(self, product_id: int, user: User) -> Product:
        product = self.repository.get(product_id, lock=True)
        if not product or not product.is_active:
            raise DomainError(404, "Produto não encontrado.")
        if product.producer_id != user.id:
            raise DomainError(403, "Você só pode alterar seus próprios produtos.")
        return product

    def create(self, data: ProductInput, user: User) -> ProductRead:
        product = Product(**data.model_dump(), producer_id=user.id)
        self.db.add(product)
        self.db.commit()
        self.db.refresh(product)
        return self.read(product)

    def update(self, product_id: int, data: ProductInput, user: User) -> ProductRead:
        product = self.owned(product_id, user)
        for key, value in data.model_dump().items():
            setattr(product, key, value)
        self.db.commit()
        return self.read(product)

    def delete(self, product_id: int, user: User) -> None:
        self.owned(product_id, user).is_active = False
        self.db.commit()
