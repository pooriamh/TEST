import { useEffect } from "react";
import { Button, Form, Input, Modal, Space } from "antd";
import type { Contact, ContactPayload } from "../types/contact";
import {
  emailRule,
  phoneRule,
  requiredNameRule,
  toEnglishDigits,
} from "../utils/validation";

interface Props {
  open: boolean;
  editingContact: Contact | null;
  onCancel: () => void;
  onSubmit: (values: ContactPayload) => Promise<void>;
  submitting: boolean;
}

export default function ContactForm({
  open,
  editingContact,
  onCancel,
  onSubmit,
  submitting,
}: Props) {
  const [form] = Form.useForm<ContactPayload>();

  useEffect(() => {
    if (open)
      form.setFieldsValue(
        editingContact
          ? {
              firstName: editingContact.firstName,
              lastName: editingContact.lastName,
              phoneNumber: editingContact.phoneNumber,
              email: editingContact.email || "",
              address: editingContact.address || "",
              description: editingContact.description || "",
            }
          : {
              firstName: "",
              lastName: "",
              phoneNumber: "",
              email: "",
              address: "",
              description: "",
            },
      );
  }, [editingContact, form, open]);

  const submit = async (values: ContactPayload) => {
    await onSubmit({
      ...values,
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      phoneNumber: toEnglishDigits(values.phoneNumber.trim()),
      email: values.email?.trim() || "",
      address: values.address?.trim() || "",
      description: values.description?.trim() || "",
    });
  };

  return (
    <Modal
      title={editingContact ? "ویرایش مخاطب" : "افزودن مخاطب"}
      open={open}
      onCancel={onCancel}
      footer={null}
      destroyOnHidden
      width={600}
      centered
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={submit}
        requiredMark={false}
        className="pt-3"
      >
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <Form.Item label="نام" name="firstName" rules={[requiredNameRule]}>
            <Input placeholder="نام مخاطب" maxLength={80} />
          </Form.Item>
          <Form.Item
            label="نام خانوادگی"
            name="lastName"
            rules={[requiredNameRule]}
          >
            <Input placeholder="نام خانوادگی مخاطب" maxLength={80} />
          </Form.Item>
          <Form.Item label="شماره تماس" name="phoneNumber" rules={[phoneRule]}>
            <Input
              placeholder="مثلاً 09123456789"
              inputMode="tel"
              maxLength={16}
            />
          </Form.Item>
          <Form.Item label="ایمیل (اختیاری)" name="email" rules={[emailRule]}>
            <Input
              placeholder="name@example.com"
              type="email"
              maxLength={120}
            />
          </Form.Item>
        </div>
        <Form.Item label="آدرس (اختیاری)" name="address">
          <Input placeholder="آدرس مخاطب" maxLength={300} />
        </Form.Item>
        <Form.Item label="توضیحات (اختیاری)" name="description">
          <Input.TextArea
            placeholder="توضیحات بیشتر درباره مخاطب"
            rows={3}
            maxLength={1000}
            showCount
          />
        </Form.Item>
        <div className="flex justify-between gap-2 border-t border-slate-100 pt-4">
          <Button
            onClick={() => {
              form.resetFields();
              onCancel();
            }}
          >
            پاک کردن فرم
          </Button>
          <Space>
            <Button onClick={onCancel}>انصراف</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {editingContact ? "ذخیره تغییرات" : "ثبت مخاطب"}
            </Button>
          </Space>
        </div>
      </Form>
    </Modal>
  );
}
