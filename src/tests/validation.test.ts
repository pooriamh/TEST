import { describe, it, expect } from "vitest";
import {
  requiredNameRule,
  phoneRule,
  emailRule,
  isValidIranPhone,
} from "../utils/validation";

const validate = async (rule: any, value: string) => {
  await rule.validator({}, value);
};

describe("Contact Validation Tests", () => {
  // Test 1
  it("should reject an empty first name", async () => {
    await expect(validate(requiredNameRule, "")).rejects.toThrow();
  });

  // Test 2
  it("should reject a name containing only spaces", async () => {
    await expect(validate(requiredNameRule, "    ")).rejects.toThrow();
  });

  // Test 3
  it("should reject a name without valid letters", async () => {
    await expect(validate(requiredNameRule, "12345")).rejects.toThrow();
  });

  // Test 4
  it("should accept a valid Persian name", async () => {
    await expect(validate(requiredNameRule, "محمد")).resolves.toBeUndefined();
  });

  // Test 5
  it("should reject an empty phone number", async () => {
    await expect(validate(phoneRule, "")).rejects.toThrow();
  });

  // Test 6
  it("should reject phone numbers containing letters", async () => {
    await expect(validate(phoneRule, "09123abc456")).rejects.toThrow();
  });

  // Test 7
  it("should reject an invalid Iranian phone number", () => {
    expect(isValidIranPhone("123456")).toBe(false);
  });

  // Test 8
  it("should accept a valid Iranian mobile number with Persian digits", () => {
    expect(isValidIranPhone("۰۹۱۲۳۴۵۶۷۸۹")).toBe(true);
  });

  // Test 9
  it("should accept an empty email because email is optional", async () => {
    await expect(validate(emailRule, "")).resolves.toBeUndefined();
  });

  // Test 10
  it("should reject an invalid email address", async () => {
    await expect(validate(emailRule, "invalid-email")).rejects.toThrow();
  });
});
