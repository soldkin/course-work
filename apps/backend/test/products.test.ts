import { parseIntParam } from "../src/utils/query";

describe("parseIntParam", () => {
  it("parses valid integer strings", () => {
    expect(parseIntParam("12")).toBe(12);
    expect(parseIntParam("0")).toBe(0);
  });

  it("returns undefined for invalid values", () => {
    expect(parseIntParam(undefined)).toBeUndefined();
    expect(parseIntParam("12.5")).toBeUndefined();
    expect(parseIntParam("-10")).toBeUndefined();
    expect(parseIntParam("abc")).toBeUndefined();
  });
});
