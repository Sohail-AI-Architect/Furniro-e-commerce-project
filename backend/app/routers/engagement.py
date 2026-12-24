from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ContactInquiry, NewsletterSubscriber
from app.schemas import ContactRequest, ContactResponse, NewsletterRequest, NewsletterResponse

router = APIRouter(prefix="/api", tags=["engagement"])


@router.post("/newsletter", response_model=NewsletterResponse)
def subscribe_newsletter(payload: NewsletterRequest, db: Session = Depends(get_db)) -> NewsletterResponse:
    email = payload.email.lower()
    existing = db.execute(
        select(NewsletterSubscriber).where(func.lower(NewsletterSubscriber.email) == email)
    ).scalar_one_or_none()
    if existing is None:
        db.add(NewsletterSubscriber(email=email))
        db.commit()
        return NewsletterResponse(ok=True, message="Thanks for subscribing!")
    return NewsletterResponse(ok=True, message="You are already subscribed.")


@router.post("/contact", response_model=ContactResponse)
def submit_contact(payload: ContactRequest, db: Session = Depends(get_db)) -> ContactResponse:
    inquiry = ContactInquiry(
        name=payload.name,
        email=payload.email.lower(),
        subject=payload.subject,
        message=payload.message,
    )
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return ContactResponse(ok=True, message="Thank you for contacting us! Your message has been received.", inquiry_id=inquiry.id)
