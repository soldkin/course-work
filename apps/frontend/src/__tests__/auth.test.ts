import { describe, expect, it } from "vitest";
import { validateAuthInput } from "../pages/LoginPage";

describe("validateAuthInput", () => {
  it("requires email and password", () => {
    expect(validateAuthInput("login", "", "")).toBe("Заполните email и пароль.");
  });

  it("requires strong password on register", () => {
    expect(validateAuthInput("register", "user@mail.com", "123")).toBe(
      "Пароль должен быть не короче 8 символов."
    );
  });

  it("accepts valid input", () => {
    expect(validateAuthInput("login", "User@mail.com", "12345678")).toBeNull();
  });
});
