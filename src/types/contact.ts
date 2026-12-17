export interface Contact {
  contactId: number | string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email?: string;
  address?: string;
  description?: string;
}

export type ContactPayload = Omit<Contact, "contactId">;
