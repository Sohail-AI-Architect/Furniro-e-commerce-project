from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Product
from app.schemas import ProductPublic, ProductsResponse

router = APIRouter(prefix="/api", tags=["products"])


@router.get("/products", response_model=ProductsResponse)
def list_products(db: Session = Depends(get_db)) -> ProductsResponse:
    products = db.execute(select(Product).order_by(Product.id.asc())).scalars().all()
    items = [
        ProductPublic(
            id=p.slug,
            slug=p.slug,
            name=p.name,
            description=p.description,
            price=p.price,
            old_price=p.old_price,
            discount=p.discount,
            is_new=p.is_new,
            category=p.category,
            image=p.image,
        )
        for p in products
    ]
    return ProductsResponse(items=items)
