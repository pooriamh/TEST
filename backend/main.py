
from contextlib import asynccontextmanager

from fastapi import FastAPI, Depends, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import models
import schemas
from database import engine, get_db


# ایجاد جدول‌های دیتابیس در صورت نبودن
models.Base.metadata.create_all(bind=engine)


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(
    title="Contact Management API",
    description="API for managing contacts",
    version="1.0.0",
    lifespan=lifespan
)


# اجازه ارتباط کلاینت با بک‌اند
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Contact Management API is running!"}


# دریافت تمام مخاطبین
@app.get("/api/contacts", response_model=list[schemas.ContactResponse])
def get_contacts(db: Session = Depends(get_db)):
    return db.query(models.Contact).order_by(
        models.Contact.contact_id
    ).all()


# افزودن مخاطب جدید
@app.post(
    "/api/contacts",
    response_model=schemas.ContactResponse,
    status_code=status.HTTP_201_CREATED
)
def create_contact(
    contact: schemas.ContactCreate,
    db: Session = Depends(get_db)
):
    existing = db.query(models.Contact).filter(
        models.Contact.phone_number == contact.phone_number
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="This phone number already exists"
        )

    new_contact = models.Contact(**contact.model_dump())

    db.add(new_contact)
    db.commit()
    db.refresh(new_contact)

    return new_contact


# ویرایش مخاطب
@app.put(
    "/api/contacts/{contact_id}",
    response_model=schemas.ContactResponse
)
def update_contact(
    contact_id: int,
    contact: schemas.ContactUpdate,
    db: Session = Depends(get_db)
):
    existing = db.query(models.Contact).filter(
        models.Contact.contact_id == contact_id
    ).first()

    if not existing:
        raise HTTPException(
            status_code=404,
            detail="Contact not found"
        )

    duplicate = db.query(models.Contact).filter(
        models.Contact.phone_number == contact.phone_number,
        models.Contact.contact_id != contact_id
    ).first()

    if duplicate:
        raise HTTPException(
            status_code=409,
            detail="This phone number already belongs to another contact"
        )

    for key, value in contact.model_dump().items():
        setattr(existing, key, value)

    db.commit()
    db.refresh(existing)

    return existing


# حذف مخاطب
@app.delete("/api/contacts/{contact_id}", status_code=204)
def delete_contact(
    contact_id: int,
    db: Session = Depends(get_db)
):
    existing = db.query(models.Contact).filter(
        models.Contact.contact_id == contact_id
    ).first()

    if not existing:
        raise HTTPException(
            status_code=404,
            detail="Contact not found"
        )

    db.delete(existing)
    db.commit()

    return Response(status_code=204)
