
import re
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class ContactBase(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    phone_number: str = Field(..., min_length=10, max_length=20)

    email: EmailStr | None = None
    address: str | None = None
    description: str | None = None

    @field_validator("first_name", "last_name")
    @classmethod
    def validate_names(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Name cannot be empty")
        return value

    @field_validator("phone_number")
    @classmethod
    def validate_phone(cls, value):
        value = value.strip()

        if not re.fullmatch(r"09\d{9}", value):
            raise ValueError("Invalid Iranian mobile number")

        return value


class ContactCreate(ContactBase):
    pass


class ContactUpdate(ContactBase):
    pass


class ContactResponse(ContactBase):
    contact_id: int

    model_config = ConfigDict(from_attributes=True)
