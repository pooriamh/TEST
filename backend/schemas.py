
import re
from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    field_validator,
    ConfigDict
)


class ContactBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    firstName: str = Field(..., min_length=1, max_length=100)
    lastName: str = Field(..., min_length=1, max_length=100)
    phoneNumber: str = Field(..., min_length=10, max_length=20)
    email: EmailStr | None = None
    address: str | None = None
    description: str | None = None

    @field_validator("email", mode="before")
    @classmethod
    def validate_email(cls, value):
        if value == "":
            return None
        return value

    @field_validator("firstName", "lastName")
    @classmethod
    def validate_names(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Name cannot be empty")
        return value

    @field_validator("phoneNumber")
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
    contactId: int
