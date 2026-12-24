from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Product

# Deterministic Furniro catalog (mirrors frontend lib/products.ts).
CATALOG: list[dict] = [
    {
        "slug": "syltherine",
        "name": "Syltherine",
        "description": "Stylish cafe chair",
        "price": 2500000,
        "old_price": 3500000,
        "discount": 30,
        "is_new": False,
        "category": "Dining",
        "image": "/images/product-syltherine.jpg",
    },
    {
        "slug": "leviosa",
        "name": "Leviosa",
        "description": "Stylish cafe chair",
        "price": 2500000,
        "old_price": None,
        "discount": None,
        "is_new": False,
        "category": "Dining",
        "image": "/images/leviosa.jpg",
    },
    {
        "slug": "lolito",
        "name": "Lolito",
        "description": "Luxury big sofa",
        "price": 7000000,
        "old_price": 14000000,
        "discount": 50,
        "is_new": False,
        "category": "Living",
        "image": "/images/product-lolito.jpg",
    },
    {
        "slug": "respira",
        "name": "Respira",
        "description": "Outdoor bar table and stool",
        "price": 500000,
        "old_price": None,
        "discount": None,
        "is_new": True,
        "category": "Living",
        "image": "/images/product-respira.jpg",
    },
    {
        "slug": "grifo",
        "name": "Grifo",
        "description": "Night lamp",
        "price": 1500000,
        "old_price": None,
        "discount": None,
        "is_new": False,
        "category": "Bedroom",
        "image": "/images/product-grifo.jpg",
    },
    {
        "slug": "muggo",
        "name": "Muggo",
        "description": "Small mug",
        "price": 150000,
        "old_price": None,
        "discount": None,
        "is_new": True,
        "category": "Dining",
        "image": "/images/product-muggo.jpg",
    },
    {
        "slug": "pingky",
        "name": "Pingky",
        "description": "Cute bed set",
        "price": 7000000,
        "old_price": 14000000,
        "discount": 50,
        "is_new": False,
        "category": "Bedroom",
        "image": "/images/product-pingky.jpg",
    },
    {
        "slug": "potty",
        "name": "Potty",
        "description": "Minimalist flower pot",
        "price": 500000,
        "old_price": None,
        "discount": None,
        "is_new": True,
        "category": "Dining",
        "image": "/images/product-potty.jpg",
    },
    {
        "slug": "asgaard-sofa",
        "name": "Asgaard sofa",
        "description": "Three-seater sofa with solid wood frame",
        "price": 250000,
        "old_price": 350000,
        "discount": 29,
        "is_new": True,
        "category": "Living",
        "image": "/images/product-asgaard-main.jpg",
    },
    {
        "slug": "outdoor-sofa-set",
        "name": "Outdoor Sofa Set",
        "description": "Three seater and two single seater outdoor sofa set",
        "price": 224000,
        "old_price": None,
        "discount": None,
        "is_new": False,
        "category": "Living",
        "image": "/images/product-outdoor-sofa.jpg",
    },
]


def seed_products(db: Session) -> None:
    existing_slugs = {
        slug for (slug,) in db.execute(select(Product.slug)).all()
    }
    changed = False
    for item in CATALOG:
        if item["slug"] in existing_slugs:
            continue
        db.add(Product(**item))
        changed = True
    if changed:
        db.commit()
