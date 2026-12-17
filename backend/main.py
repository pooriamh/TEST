
from fastapi import FastAPI, Depends, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from sqlalchemy import or_

import models
import schemas
from fastapi.encoders import jsonable_encoder
from database import engine, get_db


models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Contact Management API",
    description="API for managing contacts",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc):
    return JSONResponse(
        status_code=400,
        content=jsonable_encoder({
            "detail": "Invalid input data",
            "errors": exc.errors()
        })
    )


@app.get("/")
def home():
    return {"message": "Contact Management API is running!"}


@app.get("/api/contacts", response_model=list[schemas.ContactResponse])
def get_contacts(db: Session = Depends(get_db)):
    return db.query(models.Contact).order_by(
        models.Contact.contactId
    ).all()


@app.get("/api/contacts/search", response_model=list[schemas.ContactResponse])
def search_contacts(
    db: Session = Depends(get_db),
    q: str | None = None,
    query: str | None = None
):
    search_term = (q if q is not None else query or "").strip()

    if not search_term:
        return []

    search_pattern = f"%{search_term}%"

    return db.query(models.Contact).filter(
        or_(
            models.Contact.firstName.ilike(search_pattern),
            models.Contact.lastName.ilike(search_pattern),
            models.Contact.phoneNumber.ilike(search_pattern)
        )
    ).order_by(models.Contact.contactId).all()


@app.get("/api/contacts/{contact_id}", response_model=schemas.ContactResponse)
def get_contact(contact_id: int, db: Session = Depends(get_db)):
    contact = db.query(models.Contact).filter(
        models.Contact.contactId == contact_id
    ).first()

    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")

    return contact


@app.post(
    "/api/contacts",
    response_model=schemas.ContactResponse,
    status_code=status.HTTP_201_CREATED
)
def create_contact(contact: schemas.ContactCreate, db: Session = Depends(get_db)):
    existing = db.query(models.Contact).filter(
        models.Contact.phoneNumber == contact.phoneNumber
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
        models.Contact.contactId == contact_id
    ).first()

    if not existing:
        raise HTTPException(status_code=404, detail="Contact not found")

    duplicate = db.query(models.Contact).filter(
        models.Contact.phoneNumber == contact.phoneNumber,
        models.Contact.contactId != contact_id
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


@app.delete("/api/contacts/{contact_id}", status_code=204)
def delete_contact(contact_id: int, db: Session = Depends(get_db)):
    existing = db.query(models.Contact).filter(
        models.Contact.contactId == contact_id
    ).first()

    if not existing:
        raise HTTPException(status_code=404, detail="Contact not found")

    db.delete(existing)
    db.commit()

    return Response(status_code=204)
