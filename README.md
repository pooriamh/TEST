# سیستم مدیریت مخاطبین (Contact Management System)

پروژه مدیریت مخاطبین با قابلیت ثبت، مشاهده، جست‌وجو، ویرایش و حذف اطلاعات مخاطبین.

این پروژه با معماری Frontend و Backend توسعه داده شده است.

## تکنولوژی‌های استفاده‌شده

### Frontend
- React
- TypeScript
- Vite
- Ant Design
- Tailwind CSS v4

### Backend
- Python 3.11
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic

## امکانات پروژه

- ثبت مخاطب جدید
- نمایش فهرست مخاطبین
- جست‌وجو بر اساس نام، نام خانوادگی و شماره تماس
- ویرایش اطلاعات مخاطب
- حذف مخاطب
- اعتبارسنجی اطلاعات ورودی
- جلوگیری از ثبت شماره تماس تکراری
- بررسی صحت آدرس ایمیل
- ذخیره دائمی اطلاعات در دیتابیس

## ساختار اطلاعات مخاطب

هر مخاطب شامل فیلدهای زیر است:

| فیلد | توضیحات |
|---|---|
| contactId | شناسه مخاطب |
| firstName | نام |
| lastName | نام خانوادگی |
| phoneNumber | شماره تماس |
| email | ایمیل |
| address | آدرس |
| description | توضیحات |

تمام نام فیلدها در API با استاندارد camelCase استفاده می‌شوند.

## ساختار پوشه‌های پروژه

```text
TEST/
│
├── backend/
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── database.py
│   └── requirements.txt
│
├── src/
│   ├── services/
│   │   └── contactService.ts
│   └── ...
│
├── README.md
├── package.json
└── ...
```

## راه‌اندازی Backend

ابتدا وارد پوشه backend شوید:

```bash
cd backend
```

ساخت محیط مجازی:

```bash
python -m venv venv
```

نصب وابستگی‌ها:

```bash
pip install -r requirements.txt
```

اجرای سرور:

```bash
python -m uvicorn main:app --reload
```

آدرس بک‌اند:

```text
http://127.0.0.1:8000
```

مستندات تعاملی API:

```text
http://127.0.0.1:8000/docs
```

دیتابیس SQLite به‌صورت خودکار ایجاد می‌شود و اطلاعات مخاطبین در آن ذخیره می‌شوند.

## راه‌اندازی Frontend

در یک ترمینال جداگانه، وارد پوشه اصلی پروژه شوید:

```bash
npm install
```

اجرای فرانت‌اند:

```bash
npm run dev
```

آدرس پیش‌فرض:

```text
http://localhost:5173
```

## API Endpoints

| Method | Endpoint | عملکرد |
|---|---|---|
| GET | /api/contacts | دریافت همه مخاطبین |
| GET | /api/contacts/{id} | دریافت مخاطب با شناسه |
| GET | /api/contacts/search?q=... | جست‌وجوی مخاطبین |
| POST | /api/contacts | ثبت مخاطب جدید |
| PUT | /api/contacts/{id} | ویرایش مخاطب |
| DELETE | /api/contacts/{id} | حذف مخاطب |

## کدهای وضعیت HTTP

| Status Code | توضیحات |
|---|---|
| 200 | عملیات موفق |
| 201 | ایجاد موفق مخاطب |
| 204 | حذف موفق |
| 400 | اطلاعات ورودی نامعتبر |
| 404 | مخاطب پیدا نشد |
| 409 | شماره تماس تکراری |

## نمونه درخواست ثبت مخاطب

```json
{
  "firstName": "Ali",
  "lastName": "Ahmadi",
  "phoneNumber": "09123456789",
  "email": "ali@example.com",
  "address": "Tehran",
  "description": "Sample contact"
}
```

## اعتبارسنجی اطلاعات

- نام و نام خانوادگی اجباری هستند.
- مقادیر خالی یا فقط شامل فاصله پذیرفته نمی‌شوند.
- شماره تماس باید معتبر و مطابق الگوی شماره موبایل ایران باشد.
- شماره تماس تکراری پذیرفته نمی‌شود.
- ایمیل اختیاری است؛ اما در صورت ورود باید معتبر باشد.
- هنگام ویرایش، وجود مخاطب و تکراری نبودن شماره تماس بررسی می‌شود.

## اتصال Frontend و Backend

آدرس پایه API در فایل زیر تنظیم شده است:

```text
src/services/contactService.ts
```

آدرس پیش‌فرض:

```typescript
const API_BASE_URL = "http://localhost:8000/api";
```

برای اجرای محلی، ابتدا Backend و سپس Frontend را اجرا کنید.

---

**Repository:** https://github.com/pooriamh/TEST