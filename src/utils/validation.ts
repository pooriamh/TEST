import type { Rule } from 'antd/es/form';

// تبدیل ارقام فارسی و عربی به انگلیسی برای اعتبارسنجی و ارسال به سرور
export const toEnglishDigits = (value = ''): string => value
  .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
  .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));

export const normalizePhone = (value = ''): string => toEnglishDigits(value).replace(/[\s()-]/g, '');

export const isValidIranPhone = (value: string): boolean => {
  const phone = normalizePhone(value);
  // موبایل ایران: 09xxxxxxxxx یا +989xxxxxxxxx یا 00989xxxxxxxxx
  // تلفن ثابت: کد کشور/صفر + کد شهر و شماره (در مجموع ۱۰ یا ۱۲ رقم)
  return /^(?:(?:\+98|0098)9\d{9}|09\d{9}|(?:\+98|0098)?0?[1-8]\d{9})$/.test(phone);
};

export const requiredNameRule: Rule = {
  validator: async (_, value: string) => {
    if (!value || !value.trim() || !/[\p{L}]/u.test(value.trim())) {
      throw new Error('نام نمی‌تواند خالی باشد و باید حداقل یک حرف داشته باشد.');
    }
  },
};

export const phoneRule: Rule = {
  validator: async (_, value: string) => {
    if (!value || !normalizePhone(value)) throw new Error('شماره تماس الزامی است.');
    if (!isValidIranPhone(value)) throw new Error('شماره تماس معتبر ایران را وارد کنید.');
  },
};

export const emailRule: Rule = {
  type: 'email',
  message: 'ساختار ایمیل معتبر نیست.',
  // ایمیل اختیاری است؛ فقط در صورت وارد شدن بررسی می‌شود.
  validator: async (_, value: string) => {
    if (!value?.trim()) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())) {
      throw new Error('ساختار ایمیل معتبر نیست.');
    }
  },
};
