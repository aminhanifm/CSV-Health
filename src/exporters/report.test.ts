import { describe, expect, it } from "vitest";
import { profileCsvText } from "../profiling/profiler";
import { exportReportAsJson, exportReportAsMarkdown } from "./report";

const csv = "name,score\nSensitive Name,10\nOther Name,100";
const result = profileCsvText(csv, { name: "scores.csv", size: csv.length });
const generatedAt = new Date("2026-01-02T03:04:05.000Z");

describe("report exporters", () => {
  it("exports a deterministic JSON report without examples or full rows", () => {
    const json = exportReportAsJson(result, generatedAt);
    const parsed = JSON.parse(json) as Record<string, unknown>;
    expect(parsed.generatedAt).toBe("2026-01-02T03:04:05.000Z");
    expect(json).not.toContain("Sensitive Name");
    expect(json).not.toContain("exampleValues");
    expect(json).not.toContain("previewRows");
  });

  it("exports a readable Markdown report without source values", () => {
    const markdown = exportReportAsMarkdown(result, generatedAt);
    expect(markdown).toContain("# CSV Health report");
    expect(markdown).toContain("## Dataset overview");
    expect(markdown).toContain("| score | number |");
    expect(markdown).toContain("Findings are indicators for review");
    expect(markdown).not.toContain("Sensitive Name");
  });
});
