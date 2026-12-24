from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_optional_user
from app.models import Order, OrderItem, Product, User
from app.schemas import OrderCreate, OrderItemPublic, OrderPublic

router = APIRouter(prefix="/api", tags=["orders"])


def _resolve_product_slug(product_id: str) -> str:
    """Handle frontend shop duplicate ids like 'syltherine-1' by resolving to base slug."""
    slug = product_id.strip()
    # try exact match first in caller; this helper generates fallback candidate
    parts = slug.rsplit("-", 1)
    if len(parts) == 2 and parts[1].isdigit():
        return parts[0]
    return slug


@router.post("/orders", response_model=OrderPublic, status_code=status.HTTP_201_CREATED)
def create_order(
    payload: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
) -> OrderPublic:
    # Load catalog products once.
    products = db.execute(select(Product)).scalars().all()
    by_slug = {p.slug: p for p in products}

    order_items: list[OrderItem] = []
    public_items: list[OrderItemPublic] = []
    total = 0

    for item in payload.items:
        raw_id = item.product_id.strip()
        product = by_slug.get(raw_id)
        if product is None:
            fallback = _resolve_product_slug(raw_id)
            product = by_slug.get(fallback)
        if product is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unknown product: {raw_id}",
            )
        line_total = product.price * item.quantity
        total += line_total
        order_items.append(
            OrderItem(
                product_id=product.id,
                product_name=product.name,
                unit_price=product.price,
                quantity=item.quantity,
                line_total=line_total,
            )
        )
        public_items.append(
            OrderItemPublic(
                product_id=product.slug,
                product_name=product.name,
                unit_price=product.price,
                quantity=item.quantity,
                line_total=line_total,
            )
        )

    customer = payload.customer
    full_name = f"{customer.first_name} {customer.last_name}".strip()
    address_line = customer.street_address
    if customer.company_name:
        address_line = f"{customer.company_name}, {address_line}"

    order = Order(
        user_id=current_user.id if current_user else None,
        customer_name=full_name,
        email=customer.email.lower(),
        phone=customer.phone,
        address_line=address_line,
        city=customer.city,
        country=customer.country,
        total_amount=total,
        status="placed",
        items=order_items,
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    return OrderPublic(
        id=order.id,
        status=order.status,
        total_amount=order.total_amount,
        created_at=order.created_at,
        items=public_items,
    )
