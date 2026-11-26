import { describe, expect, it } from "vitest";
import { checkoutSchema, type CheckoutInput } from "./validation";

const ph: CheckoutInput = {
  fullName: "Niña Santos",
  phone: "0917 123 4567",
  email: "nina@example.ph",
  country: "PH",
  line1: "Unit 4B, 12 Mabini Street",
  line2: "",
  barangay: "San Antonio",
  city: "Pasig",
  region: "Metro Manila",
  postalCode: "1605",
  notes: "Blue gate beside the sari-sari store",
  saveAddress: false,
};

const us: CheckoutInput = {
  ...ph,
  fullName: "Jordan Lee",
  phone: "(212) 555-0123",
  email: "jordan@example.com",
  country: "US",
  barangay: "",
  city: "New York",
  region: "NY",
  postalCode: "10001",
};

const gb: CheckoutInput = {
  ...ph,
  fullName: "Sam Müller",
  phone: "07911 123456",
  country: "GB",
  barangay: "",
  city: "London",
  region: "",
  postalCode: "sw1a1aa",
};

const errorsFor = (input: CheckoutInput) => {
  const result = checkoutSchema.safeParse(input);
  if (result.success) return {};
  return Object.fromEntries(result.error.issues.map((i) => [i.path.join("."), i.message]));
};

describe("checkoutSchema: valid orders", () => {
  it("accepts a Philippine address and stores the phone in international format", () => {
    const result = checkoutSchema.parse(ph);
    expect(result.customer).toEqual({
      fullName: "Niña Santos",
      phone: "+639171234567",
      email: "nina@example.ph",
    });
    expect(result.address).toEqual({
      country: "PH",
      line1: "Unit 4B, 12 Mabini Street",
      line2: undefined,
      barangay: "San Antonio",
      city: "Pasig",
      region: "Metro Manila",
      postalCode: "1605",
      notes: "Blue gate beside the sari-sari store",
    });
  });

  it("accepts a US address with a state", () => {
    const result = checkoutSchema.parse(us);
    expect(result.customer.phone).toBe("+12125550123");
    expect(result.address.region).toBe("NY");
    expect(result.address.barangay).toBeUndefined();
  });

  it("accepts a UK address without a county and tidies the postcode", () => {
    const result = checkoutSchema.parse(gb);
    expect(result.address.postalCode).toBe("SW1A 1AA");
    expect(result.address.region).toBeUndefined();
    expect(result.customer.phone).toBe("+447911123456");
  });

  it("accepts an EU address", () => {
    const result = checkoutSchema.parse({
      ...gb,
      country: "DE",
      phone: "030 123456",
      city: "Berlin",
      postalCode: "10115",
    });
    expect(result.address.country).toBe("DE");
    expect(result.customer.phone).toBe("+4930123456");
  });

  it("drops a barangay sent for a country outside the Philippines", () => {
    expect(checkoutSchema.parse({ ...us, barangay: "Leftover" }).address.barangay).toBeUndefined();
  });

  it("trims spaces and keeps accented letters, emoji and HTML as plain text", () => {
    const result = checkoutSchema.parse({
      ...ph,
      fullName: "  José 😀 Müller  ",
      notes: "<script>alert(1)</script>",
    });
    expect(result.customer.fullName).toBe("José 😀 Müller");
    expect(result.address.notes).toBe("<script>alert(1)</script>");
  });
});

describe("checkoutSchema: errors", () => {
  it("lists every missing required field at once", () => {
    const errors = errorsFor({
      ...ph,
      fullName: "",
      phone: "",
      email: "",
      line1: "",
      barangay: "",
      city: "",
      region: "",
      postalCode: "",
    });
    expect(errors).toMatchObject({
      fullName: "Enter your full name.",
      phone: "Enter your mobile number.",
      email: "Enter your email address.",
      line1: "Enter your house or unit number and street.",
      barangay: "Enter your barangay.",
      city: "Enter your city or municipality.",
      region: "Enter your province.",
      postalCode: "Enter your postal code.",
    });
  });

  it.each([
    ["A", "Your name must be 2 to 80 characters."],
    ["x".repeat(81), "Your name must be 2 to 80 characters."],
  ])("rejects the name %j", (fullName, message) => {
    expect(errorsFor({ ...ph, fullName }).fullName).toBe(message);
  });

  it("allows an 80-character name with emoji counted as one character each", () => {
    expect(errorsFor({ ...ph, fullName: "😀".repeat(80) }).fullName).toBeUndefined();
  });

  it("checks the phone number against the selected country", () => {
    expect(errorsFor({ ...ph, phone: "12345" }).phone).toBe(
      "Enter a valid mobile number for Philippines.",
    );
    expect(errorsFor({ ...us, phone: "0917 123 4567" }).phone).toBe(
      "Enter a valid mobile number for United States.",
    );
  });

  it.each([
    [ph, "123", "Enter a 4-digit postal code, like 1100."],
    [ph, "12345", "Enter a 4-digit postal code, like 1100."],
    [us, "1234", "Enter a 5-digit ZIP code, like 10001."],
    [us, "ABCDE", "Enter a 5-digit ZIP code, like 10001."],
    [gb, "12345", "Enter a valid UK postcode, like SW1A 1AA."],
  ])("checks the postal code format per country", (input, postalCode, message) => {
    expect(errorsFor({ ...input, postalCode }).postalCode).toBe(message);
  });

  it("requires a real US state", () => {
    expect(errorsFor({ ...us, region: "" }).region).toBe("Choose your state.");
    expect(errorsFor({ ...us, region: "ZZ" }).region).toBe("Choose your state.");
  });

  it("only asks for a barangay in the Philippines", () => {
    expect(errorsFor({ ...ph, barangay: "" }).barangay).toBe("Enter your barangay.");
    expect(errorsFor({ ...us, barangay: "" }).barangay).toBeUndefined();
  });

  it("limits delivery notes to 200 characters", () => {
    expect(errorsFor({ ...ph, notes: "n".repeat(201) }).notes).toBe(
      "Delivery notes must be 200 characters or fewer.",
    );
    expect(errorsFor({ ...ph, notes: "n".repeat(200) }).notes).toBeUndefined();
  });

  it("rejects a country we do not deliver to", () => {
    expect(errorsFor({ ...ph, country: "JP" as CheckoutInput["country"] }).country).toBe(
      "Choose your country.",
    );
  });
});
