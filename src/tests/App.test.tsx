import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import { contactService } from "../services/contactService";
import type { Contact } from "../types/contact";

vi.mock("../services/contactService", () => ({
  contactService: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    search: vi.fn(),
  },
  comparablePhone: (phone: string) =>
    phone
      .replace(/[۰-۹]/g, (digit: string) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
      .replace(/[\s()-]/g, ""),
}));

const mockContacts: Contact[] = [
  {
    contactId: 1,
    firstName: "محمد",
    lastName: "احمدی",
    phoneNumber: "09123456789",
    email: "mohammad@test.com",
    address: "تهران",
    description: "مخاطب اول",
  },
  {
    contactId: 2,
    firstName: "علی",
    lastName: "رضایی",
    phoneNumber: "09351234567",
    email: "ali@test.com",
    address: "اصفهان",
    description: "مخاطب دوم",
  },
];

const mockedService = vi.mocked(contactService);

const openCreateForm = async () => {
  await userEvent.click(screen.getByRole("button", { name: /افزودن مخاطب/i }));
};

const fillContactForm = async (data: {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email?: string;
}) => {
  await userEvent.type(
    screen.getByPlaceholderText("نام مخاطب"),
    data.firstName,
  );

  await userEvent.type(
    screen.getByPlaceholderText("نام خانوادگی مخاطب"),
    data.lastName,
  );

  await userEvent.type(
    screen.getByPlaceholderText("مثلاً 09123456789"),
    data.phoneNumber,
  );

  if (data.email) {
    await userEvent.type(
      screen.getByPlaceholderText("name@example.com"),
      data.email,
    );
  }
};

describe("Contacts Application Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedService.getAll.mockResolvedValue(mockContacts);
  });

  // Test 11
  it("should display the contacts list", async () => {
    render(<App />);

    expect(await screen.findByText("محمد احمدی")).toBeInTheDocument();
    expect(screen.getByText("علی رضایی")).toBeInTheDocument();
  });

  // Test 12
  it("should add a new contact successfully", async () => {
    mockedService.create.mockResolvedValue({
      contactId: 3,
      firstName: "رضا",
      lastName: "کریمی",
      phoneNumber: "09111111111",
    });

    render(<App />);

    await openCreateForm();

    await fillContactForm({
      firstName: "رضا",
      lastName: "کریمی",
      phoneNumber: "09111111111",
    });

    await userEvent.click(screen.getByRole("button", { name: "ثبت مخاطب" }));

    await waitFor(() => {
      expect(mockedService.create).toHaveBeenCalled();
    });

    expect(await screen.findByText("رضا کریمی")).toBeInTheDocument();
  });

  // Test 13
  it("should prevent adding a contact with a duplicate phone number", async () => {
    render(<App />);

    await openCreateForm();

    await fillContactForm({
      firstName: "حسین",
      lastName: "محمدی",
      phoneNumber: "09123456789",
    });

    await userEvent.click(screen.getByRole("button", { name: "ثبت مخاطب" }));

    await waitFor(() => {
      expect(mockedService.create).not.toHaveBeenCalled();
    });

    expect(mockedService.create).not.toHaveBeenCalled();
  });

  // Test 14
  it("should edit a contact and allow keeping its current phone number", async () => {
    const updatedContact = {
      ...mockContacts[0],
      firstName: "محمدرضا",
    };

    mockedService.update.mockResolvedValue(updatedContact);

    render(<App />);

    await screen.findByText("محمد احمدی");

    await userEvent.click(
      screen.getAllByRole("button", { name: "ویرایش مخاطب" })[0],
    );

    const firstNameInput = screen.getByPlaceholderText("نام مخاطب");

    await userEvent.clear(firstNameInput);
    await userEvent.type(firstNameInput, "محمدرضا");

    await userEvent.click(
      screen.getByRole("button", { name: "ذخیره تغییرات" }),
    );

    await waitFor(() => {
      expect(mockedService.update).toHaveBeenCalledWith(
        1,
        expect.objectContaining({
          firstName: "محمدرضا",
          phoneNumber: "09123456789",
        }),
      );
    });

    expect(await screen.findByText("محمدرضا احمدی")).toBeInTheDocument();
  });

  // Test 15
  it("should delete a contact after confirmation", async () => {
    render(<App />);

    await screen.findByText("محمد احمدی");

    const deleteButtons = screen.getAllByRole("button", {
      name: /حذف/,
    });

    await userEvent.click(deleteButtons[0]);

    expect(screen.getAllByText("محمد احمدی").length).toBeGreaterThan(0);

    await userEvent.click(
      screen.getByRole("button", { name: "حذف" }),
    );

    await waitFor(() => {
      expect(mockedService.remove).toHaveBeenCalled();
    });
  });

  // Test 16
  it("should not delete a contact when confirmation is cancelled", async () => {
    render(<App />);

    await screen.findByText("محمد احمدی");

    await userEvent.click(
      screen.getAllByRole("button", { name: "حذف مخاطب" })[0],
    );

    await userEvent.click(screen.getByRole("button", { name: "انصراف" }));

    expect(mockedService.remove).not.toHaveBeenCalled();

    expect(screen.getAllByText("محمد احمدی").length).toBeGreaterThan(0);
  });

  // Test 17
  it("should search contacts by first name", async () => {
    render(<App />);

    await screen.findByText("محمد احمدی");

    fireEvent.change(screen.getByPlaceholderText(/جستجو بر اساس نام/), {
      target: { value: "محمد" },
    });

    expect(screen.getByText("محمد احمدی")).toBeInTheDocument();
    expect(screen.queryByText("علی رضایی")).not.toBeInTheDocument();
  });

  // Test 18
  it("should search contacts by last name", async () => {
    render(<App />);

    await screen.findByText("محمد احمدی");

    fireEvent.change(screen.getByPlaceholderText(/جستجو بر اساس نام/), {
      target: { value: "رضایی" },
    });

    expect(screen.getByText("علی رضایی")).toBeInTheDocument();
    expect(screen.queryByText("محمد احمدی")).not.toBeInTheDocument();
  });

  // Test 19
  it("should search contacts by phone number", async () => {
    render(<App />);

    await screen.findByText("محمد احمدی");

    fireEvent.change(screen.getByPlaceholderText(/جستجو بر اساس نام/), {
      target: { value: "09351234567" },
    });

    expect(screen.getByText("علی رضایی")).toBeInTheDocument();
    expect(screen.queryByText("محمد احمدی")).not.toBeInTheDocument();
  });

  // Test 20
  it("should display all contacts when search is cleared", async () => {
    render(<App />);

    await screen.findByText("محمد احمدی");

    const searchInput = screen.getByPlaceholderText(/جستجو بر اساس نام/);

    fireEvent.change(searchInput, {
      target: { value: "محمد" },
    });

    expect(screen.queryByText("علی رضایی")).not.toBeInTheDocument();

    fireEvent.change(searchInput, {
      target: { value: "" },
    });

    expect(screen.getByText("محمد احمدی")).toBeInTheDocument();
    expect(screen.getByText("علی رضایی")).toBeInTheDocument();
  });
});
