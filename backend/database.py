
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# مسیر ذخیره دیتابیس
BASE_DIR = Path(__file__).resolve().parent
DATABASE_URL = f"sqlite:///{BASE_DIR / 'contacts.db'}"

# ایجاد اتصال به دیتابیس
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

# ساخت Session برای ارتباط با دیتابیس
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# کلاس پایه مدل‌های دیتابیس
Base = declarative_base()


# مدیریت اتصال دیتابیس
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
