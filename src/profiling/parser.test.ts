import { describe, expect, it } from "vitest";
import { parseCsvText } from "./parser";

describe("parseCsvText", () => {
  it("reports an empty file", () => {
    const result = parseCsvText("  \n ");
    expect(result.headers).toEqual([]);
    expect(result.errors[0]?.code).toBe("EmptyFile");
  });

  it("supports headers without data rows", () => {
    const result = parseCsvText("name,age\n");
    expect(result.headers).toEqual(["name", "age"]);
    expect(result.rows).toEqual([]);
    expect(result.errors).toEqual([]);
  });

  it("preserves quoted fields containing commas", () => {
    const result = parseCsvText('name,note\nAda,"hello, world"');
    expect(result.rows).toEqual([["Ada", "hello, world"]]);
  });

  it("creates stable unique names for blank and repeated headers", () => {
    const result = parseCsvText("name,name,\nA,B,C");
    expect(result.headers).toEqual(["name", "name (2)", "Unnamed column 3"]);
  });

  it("reports inconsistent field counts and pads short rows", () => {
    const result = parseCsvText("a,b\n1\n2,3,4");
    expect(result.rows).toEqual([
      ["1", ""],
      ["2", "3"],
    ]);
    expect(result.errors.map((error) => error.code)).toEqual(["TooFewFields", "TooManyFields"]);
  });

  it("reports malformed quoted input", () => {
    const result = parseCsvText('a,b\n1,"unterminated');
    expect(result.errors.some((error) => error.type === "Quotes")).toBe(true);
  });
});
