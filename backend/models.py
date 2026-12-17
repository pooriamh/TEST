
from sqlalchemy import Column, Integer, String, Text
from database import Base


class Contact(Base):
    __tablename__ = "contacts"

    contactId = Column("contact_id", Integer, primary_key=True, index=True, autoincrement=True)

    firstName = Column("first_name", String(100), nullable=False)
    lastName = Column("last_name", String(100), nullable=False)

    phoneNumber = Column("phone_number", String(20), nullable=False, unique=True, index=True)

    email = Column(String(255), nullable=True)
    address = Column(String(500), nullable=True)
    description = Column(Text, nullable=True)
