import { describe, expect, it } from "vitest";
import { inferColumnType, isMissingValue, parseDateValue, parseNumberValue } from "./typeInference";

describe("type inference", () => {
  it("uses documented common missing markers", () => {
    expect(["", "  ", "NA", "n/a", "null"].every(isMissingValue)).toBe(true);
    expect(isMissingValue("none")).toBe(false);
  });

  it("parses plain, scientific, and grouped numbers", () => {
    expect(parseNumberValue("-12.5")).toBe(-12.5);
    expect(parseNumberValue("1e3")).toBe(1000);
    expect(parseNumberValue("1,250.50")).toBe(1250.5);
    expect(parseNumberValue("12px")).toBeNull();
  });

  it("rejects impossible dates deterministically", () => {
    expect(parseDateValue("2024-02-29")?.format).toBe("iso");
    expect(parseDateValue("2025-01-02 03:04")?.timestamp).toBe(Date.UTC(2025, 0, 2, 3, 4));
    expect(parseDateValue("2025-02-29")).toBeNull();
    expect(parseDateValue("31/01/2025")).toBeNull();
  });

  it("infers booleans and empty columns", () => {
    expect(inferColumnType(["yes", "no", "true"])).toBe("boolean");
    expect(inferColumnType(["", "NA", "null"])).toBe("empty");
  });
});
