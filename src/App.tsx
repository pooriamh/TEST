import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Button,
  Empty,
  Input,
  Modal,
  Space,
  Table,
  Tag,
  Tooltip,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  SearchOutlined,
  UserOutlined,
  TeamOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import ContactForm from "./components/ContactForm";
import { contactService, comparablePhone } from "./services/contactService";
import type { Contact, ContactPayload } from "./types/contact";

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [loadError, setLoadError] = useState("");
  const [messageApi, contextHolder] = message.useMessage();

  const loadContacts = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      // TODO(API): در صورت صفحه‌بندی یا ساختار متفاوت پاسخ، این بخش را هماهنگ کنید.
      const data = await contactService.getAll();
      setContacts(Array.isArray(data) ? data : []);
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "دریافت فهرست مخاطبین ناموفق بود.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadContacts();
  }, [loadContacts]);

  const filteredContacts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return contacts;
    const normalizedQuery = comparablePhone(query);
    return contacts.filter(
      (contact) =>
        `${contact.firstName} ${contact.lastName}`
          .toLocaleLowerCase()
          .includes(query) ||
        contact.firstName.toLocaleLowerCase().includes(query) ||
        contact.lastName.toLocaleLowerCase().includes(query) ||
        comparablePhone(contact.phoneNumber).includes(normalizedQuery || query),
    );
  }, [contacts, search]);

  const openCreate = () => {
    setEditingContact(null);
    setFormOpen(true);
  };
  const openEdit = (contact: Contact) => {
    setEditingContact(contact);
    setFormOpen(true);
  };

  const handleSubmit = async (values: ContactPayload) => {
    const duplicate = contacts.some(
      (contact) =>
        comparablePhone(contact.phoneNumber) ===
          comparablePhone(values.phoneNumber) &&
        contact.contactId !== editingContact?.contactId,
    );
    if (duplicate) {
      messageApi.error("این شماره تماس قبلاً برای مخاطب دیگری ثبت شده است.");
      return;
    }

    setSubmitting(true);
    try {
      if (editingContact) {
        const updated = await contactService.update(
          editingContact.contactId,
          values,
        );
        setContacts((current) =>
          current.map((item) =>
            item.contactId === editingContact.contactId
              ? updated || { ...editingContact, ...values }
              : item,
          ),
        );
        messageApi.success("اطلاعات مخاطب ویرایش شد.");
      } else {
        const created = await contactService.create(values);
        // اگر سرور مخاطب ایجادشده را برنگرداند، فهرست مجدداً دریافت می‌شود.
        if (created?.contactId !== undefined)
          setContacts((current) => [created, ...current]);
        else await loadContacts();
        messageApi.success("مخاطب با موفقیت اضافه شد.");
      }
      setFormOpen(false);
    } catch (error) {
      messageApi.error(
        error instanceof Error ? error.message : "ثبت اطلاعات ناموفق بود.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (contact: Contact) => {
    Modal.confirm({
      title: "حذف مخاطب",
      content: `آیا از حذف «${contact.firstName} ${contact.lastName}» مطمئن هستید؟ این عملیات قابل بازگشت نیست.`,
      okText: "بله، حذف شود",
      cancelText: "انصراف",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await contactService.remove(contact.contactId);
          setContacts((current) =>
            current.filter((item) => item.contactId !== contact.contactId),
          );
          messageApi.success("مخاطب حذف شد.");
        } catch (error) {
          messageApi.error(
            error instanceof Error ? error.message : "حذف مخاطب ناموفق بود.",
          );
          throw error;
        }
      },
    });
  };

  const columns: ColumnsType<Contact> = [
    {
      title: "ردیف",
      key: "index",
      width: 76,
      align: "center",
      render: (_v, _r, index) => (
        <span className="text-slate-400">{index + 1}</span>
      ),
    },
    {
      title: "نام و نام خانوادگی",
      key: "fullname",
      render: (_v, record) => (
        <div className="flex items-center gap-2">
          <Avatar size="small" className="bg-blue-50 text-blue-600">
            {record.firstName?.[0] || <UserOutlined />}
          </Avatar>
          <span className="font-medium text-slate-700">
            {record.firstName} {record.lastName}
          </span>
        </div>
      ),
    },
    {
      title: "شماره تماس",
      dataIndex: "phoneNumber",
      key: "phoneNumber",
      width: 160,
      render: (value: string) => (
        <span dir="ltr" className="inline-block text-slate-600">
          {value}
        </span>
      ),
    },
    {
      title: "ایمیل",
      dataIndex: "email",
      key: "email",
      ellipsis: true,
      render: (value?: string) =>
        value || <span className="text-slate-300">—</span>,
    },
    {
      title: "آدرس",
      dataIndex: "address",
      key: "address",
      ellipsis: true,
      render: (value?: string) =>
        value || <span className="text-slate-300">—</span>,
    },
    {
      title: "عملیات",
      key: "actions",
      width: 112,
      align: "center",
      render: (_v, record) => (
        <Space size={4}>
          <Tooltip title="ویرایش">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => openEdit(record)}
            />
          </Tooltip>
          <Tooltip title="حذف">
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f8fa] px-4 py-8 sm:px-8">
      {contextHolder}
      <main className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
              <TeamOutlined className="text-xl" />
            </div>
            <div>
              <h1 className="m-0 text-xl font-bold text-slate-800">
                مدیریت مخاطبین
              </h1>
              <p className="mb-0 mt-1 text-sm text-slate-500">
                اطلاعات مخاطبین خود را ساده و سریع مدیریت کنید.
              </p>
            </div>
          </div>
          <Button
            type="primary"
            size="large"
            icon={<PlusOutlined />}
            onClick={openCreate}
          >
            افزودن مخاطب
          </Button>
        </header>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] sm:p-6">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="m-0 text-base font-semibold text-slate-800">
                فهرست مخاطبین
              </h2>
              <p className="mb-0 mt-1 text-xs text-slate-400">
                {contacts.length} مخاطب ثبت شده
              </p>
            </div>
            <div className="flex w-full gap-2 sm:w-auto">
              <Input
                allowClear
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                prefix={<SearchOutlined className="text-slate-400" />}
                placeholder="جستجو بر اساس نام، نام خانوادگی یا شماره..."
                className="sm:w-80"
              />
              <Tooltip title="بارگذاری مجدد">
                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => void loadContacts()}
                  loading={loading}
                />
              </Tooltip>
            </div>
          </div>

          {loadError && (
            <Alert
              className="mb-4"
              type="error"
              showIcon
              message="خطا در دریافت اطلاعات"
              description={loadError}
              action={
                <Button size="small" onClick={() => void loadContacts()}>
                  تلاش مجدد
                </Button>
              }
            />
          )}
          <div className="mb-4 flex items-center gap-2 text-xs text-slate-500">
            <Tag color="blue">{filteredContacts.length}</Tag>
            <span>{search.trim() ? "نتیجه جستجو" : "مخاطب"}</span>
            {search.trim() && (
              <Button type="link" size="small" onClick={() => setSearch("")}>
                پاک کردن جستجو
              </Button>
            )}
          </div>
          <Table<Contact>
            rowKey="contactId"
            columns={columns}
            dataSource={filteredContacts}
            loading={loading}
            pagination={{
              pageSize: 8,
              showSizeChanger: false,
              showTotal: (total) => `مجموع ${total} مخاطب`,
            }}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={
                    search.trim()
                      ? "مخاطبی با این مشخصات پیدا نشد."
                      : "هنوز مخاطبی ثبت نشده است."
                  }
                />
              ),
            }}
            scroll={{ x: 700 }}
          />
        </section>
        <footer className="mt-5 text-center text-xs text-slate-400">
          سامانه مدیریت مخاطبین · نسخه آموزشی
        </footer>
      </main>

      <ContactForm
        open={formOpen}
        editingContact={editingContact}
        onCancel={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        submitting={submitting}
      />
    </div>
  );
}
