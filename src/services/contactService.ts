import type { Contact, ContactPayload } from "../types/contact";
import { normalizePhone, toEnglishDigits } from "../utils/validation";

// آدرس پایه بک‌اند را بعد از هماهنگی با توسعه‌دهنده Python تنظیم کنید.
const API_BASE_URL = "http://localhost:8000/api";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  if (!response.ok) {
    let message = "خطایی در ارتباط با سرور رخ داد.";
    try {
      const body = await response.json();
      message = body.detail || body.message || message;
    } catch {
      /* پاسخ سرور JSON نیست */
    }
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const contactService = {
  // TODO(API): متناسب با اندپوینت واقعی بک‌اند، مسیر و شکل پاسخ را اصلاح کنید.
  getAll: () => request<Contact[]>("/contacts"),

  // TODO(API): جستجو سمت سرور؛ پارامتر q باید در نام، نام خانوادگی و شماره جستجو کند.
  search: (query: string) =>
    request<Contact[]>(`/contacts/search?q=${encodeURIComponent(query)}`),

  // TODO(API): افزودن مخاطب
  create: (payload: ContactPayload) =>
    request<Contact>("/contacts", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        phoneNumber: normalizePhone(payload.phoneNumber),
      }),
    }),

  // TODO(API): ویرایش مخاطب؛ contactId را با شناسه مورد انتظار بک‌اند هماهنگ کنید.
  update: (contactId: Contact["contactId"], payload: ContactPayload) =>
    request<Contact>(`/contacts/${contactId}`, {
      method: "PUT",
      body: JSON.stringify({
        ...payload,
        phoneNumber: normalizePhone(payload.phoneNumber),
      }),
    }),

  // TODO(API): حذف مخاطب
  remove: (contactId: Contact["contactId"]) =>
    request<void>(`/contacts/${contactId}`, { method: "DELETE" }),
};

// برای جلوگیری از تفاوت ارقام فارسی/انگلیسی در بررسی شماره تکراری سمت کلاینت
export const comparablePhone = (phone: string) =>
  toEnglishDigits(normalizePhone(phone));
