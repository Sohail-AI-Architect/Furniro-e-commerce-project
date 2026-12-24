from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


def _normalize_email(value: str) -> str:
    return value.strip().lower()


class UserCreate(BaseModel):
    full_name: str = Field(max_length=120)
    email: str = Field(max_length=255)
    password: str = Field(max_length=128)


class UserLogin(BaseModel):
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return _normalize_email(value)


class UserPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: str
    created_at: datetime


class AuthResponse(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"
    user: UserPublic


class ProductPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    slug: str
    name: str
    description: str
    price: int
    old_price: int | None = None
    discount: int | None = None
    is_new: bool = False
    category: str
    image: str


class ProductsResponse(BaseModel):
    items: list[ProductPublic]


class NewsletterRequest(BaseModel):
    email: str = Field(min_length=5, max_length=255)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        email = _normalize_email(value)
        if "@" not in email or "." not in email.split("@")[-1]:
            raise ValueError("Enter a valid email address.")
        return email


class NewsletterResponse(BaseModel):
    ok: bool
    message: str


class ContactRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=255)
    subject: str = Field(default="", max_length=200)
    message: str = Field(min_length=5, max_length=4000)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        return " ".join(value.split())

    @field_validator("email")
    @classmethod
    def clean_email(cls, value: str) -> str:
        email = _normalize_email(value)
        if "@" not in email or "." not in email.split("@")[-1]:
            raise ValueError("Enter a valid email address.")
        return email

    @field_validator("subject")
    @classmethod
    def clean_subject(cls, value: str) -> str:
        return value.strip()

    @field_validator("message")
    @classmethod
    def clean_message(cls, value: str) -> str:
        msg = value.strip()
        if len(msg) < 5:
            raise ValueError("Message is too short.")
        return msg


class ContactResponse(BaseModel):
    ok: bool
    message: str
    inquiry_id: int


class OrderItemInput(BaseModel):
    product_id: str = Field(min_length=1, max_length=120)
    quantity: int = Field(default=1, ge=1, le=99)


class OrderCustomer(BaseModel):
    first_name: str = Field(min_length=1, max_length=100)
    last_name: str = Field(min_length=1, max_length=100)
    company_name: str = Field(default="", max_length=150)
    country: str = Field(default="", max_length=120)
    street_address: str = Field(min_length=3, max_length=300)
    city: str = Field(min_length=2, max_length=120)
    province: str = Field(default="", max_length=120)
    zip_code: str = Field(default="", max_length=30)
    phone: str = Field(default="", max_length=50)
    email: str = Field(min_length=5, max_length=255)
    additional_info: str = Field(default="", max_length=1000)

    @field_validator("email")
    @classmethod
    def clean_email(cls, value: str) -> str:
        email = _normalize_email(value)
        if "@" not in email or "." not in email.split("@")[-1]:
            raise ValueError("Enter a valid email address.")
        return email

    @field_validator("first_name", "last_name", "company_name", "country", "street_address", "city", "province", "zip_code", "phone", "additional_info")
    @classmethod
    def clean_text(cls, value: str) -> str:
        return " ".join(value.split()) if isinstance(value, str) else value


class OrderCreate(BaseModel):
    items: list[OrderItemInput] = Field(min_length=1)
    customer: OrderCustomer
    payment_method: Literal["bank", "cod"] = "bank"


class OrderItemPublic(BaseModel):
    product_id: str
    product_name: str
    unit_price: int
    quantity: int
    line_total: int


class OrderPublic(BaseModel):
    id: int
    status: str
    total_amount: int
    currency: str = "IDR"
    created_at: datetime
    items: list[OrderItemPublic]
