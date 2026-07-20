import { describe, expect, it } from "vitest";
import { profileCsvText } from "./profiler";

const profile = (csv: string) => profileCsvText(csv, { name: "test.csv", size: csv.length });

describe("profileCsvText", () => {
  it("counts missing values and complete rows", () => {
    const result = profile("name,age\nAda,36\nGrace,\nLinus,N/A");
    expect(result.columns[1]).toMatchObject({
      name: "age",
      missingCount: 2,
      missingPercentage: 66.66666666666666,
    });
    expect(result.overview.completeRowCount).toBe(1);
    expect(result.issues.some((issue) => issue.kind === "missing-values")).toBe(true);
  });

  it("detects repeated rows after the first occurrence", () => {
    const result = profile("name,score\nAda,10\nAda,10\nAda,10\nGrace,12");
    expect(result.overview.duplicateRowCount).toBe(2);
    expect(result.issues.find((issue) => issue.kind === "duplicate-rows")?.count).toBe(2);
  });

  it("infers mixed data types", () => {
    const result = profile("value\n10\n20\nunknown");
    expect(result.columns[0]?.inferredType).toBe("mixed");
    expect(result.issues.some((issue) => issue.kind === "mixed-types")).toBe(true);
  });

  it("calculates numerical statistics and IQR outliers", () => {
    const result = profile("value\n1\n2\n3\n4\n100");
    expect(result.columns[0]?.numeric).toMatchObject({
      min: 1,
      max: 100,
      mean: 22,
      median: 3,
      q1: 2,
      q3: 4,
      outlierCount: 1,
    });
    expect(result.issues.find((issue) => issue.kind === "numerical-outliers")?.count).toBe(1);
  });

  it("infers ISO dates and calculates the date range", () => {
    const result = profile("created_at\n2025-02-03\n2025-01-01\n2025-03-10");
    expect(result.columns[0]).toMatchObject({
      inferredType: "date",
      date: {
        earliest: "2025-01-01T00:00:00.000Z",
        latest: "2025-03-10T00:00:00.000Z",
      },
    });
  });

  it("detects invalid and inconsistent date formats", () => {
    const result = profile("date\n2025-01-01\n01/03/2025\n2025-13-01");
    expect(result.issues.some((issue) => issue.kind === "inconsistent-dates")).toBe(true);
  });

  it("detects constant columns, empty columns, and empty rows", () => {
    const result = profile("status,unused\nactive,\nactive,\n,");
    expect(result.columns.map((column) => column.inferredType)).toEqual(["text", "empty"]);
    expect(result.overview.emptyRowCount).toBe(1);
    expect(result.issues.map((issue) => issue.kind)).toEqual(
      expect.arrayContaining(["constant-column", "empty-column", "empty-rows"]),
    );
  });

  it("keeps headers-only profiles deterministic", () => {
    const result = profile("name,age\n");
    expect(result.overview).toMatchObject({
      rowCount: 0,
      columnCount: 2,
      completeRowCount: 0,
      completeRowPercentage: 0,
    });
    expect(result.columns.every((column) => column.inferredType === "empty")).toBe(true);
  });
});
