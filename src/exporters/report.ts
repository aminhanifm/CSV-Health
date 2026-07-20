import type { DatasetProfile, ExportedReport } from "../types/profile";

export const PRIVACY_NOTE =
  "This report contains aggregate statistics and findings only. CSV contents were processed locally in the browser.";

export const buildExportedReport = (
  profile: DatasetProfile,
  generatedAt: Date = new Date(),
): ExportedReport => ({
  schemaVersion: 1,
  generatedAt: generatedAt.toISOString(),
  privacyNote: PRIVACY_NOTE,
  file: profile.file,
  overview: profile.overview,
  columns: profile.columns.map((column) => ({
    name: column.name,
    inferredType: column.inferredType,
    missingCount: column.missingCount,
    missingPercentage: column.missingPercentage,
    uniqueCount: column.uniqueCount,
    numeric: column.numeric,
    date: column.date,
  })),
  issues: profile.issues,
  parsingErrors: profile.parsingErrors,
});

export const exportReportAsJson = (profile: DatasetProfile, generatedAt?: Date): string =>
  `${JSON.stringify(buildExportedReport(profile, generatedAt), null, 2)}\n`;

const escapeTableCell = (value: string): string =>
  value.replaceAll("|", "\\|").replaceAll("\n", " ");
const formatNumber = (value: number): string =>
  Number.isInteger(value)
    ? value.toLocaleString("en-US")
    : value.toLocaleString("en-US", { maximumFractionDigits: 3 });

export const exportReportAsMarkdown = (profile: DatasetProfile, generatedAt?: Date): string => {
  const report = buildExportedReport(profile, generatedAt);
  const { overview } = report;
  const lines = [
    "# CSV Health report",
    "",
    `Generated: ${report.generatedAt}`,
    "",
    `> ${PRIVACY_NOTE}`,
    "",
    "## Dataset overview",
    "",
    `- File: ${report.file.name}`,
    `- File size: ${report.file.size.toLocaleString("en-US")} bytes`,
    `- Rows: ${overview.rowCount.toLocaleString("en-US")}`,
    `- Columns: ${overview.columnCount.toLocaleString("en-US")}`,
    `- Complete rows: ${overview.completeRowCount.toLocaleString("en-US")} (${overview.completeRowPercentage.toFixed(1)}%)`,
    `- Duplicate rows: ${overview.duplicateRowCount.toLocaleString("en-US")}`,
    `- Detected indicators: ${overview.totalIssues.toLocaleString("en-US")}`,
    `- Parsing errors: ${overview.parsingErrorCount.toLocaleString("en-US")}`,
    "",
    "## Columns",
    "",
    "| Column | Type | Missing | Unique | Range or summary |",
    "| --- | --- | ---: | ---: | --- |",
  ];

  report.columns.forEach((column) => {
    const summary = column.numeric
      ? `min ${formatNumber(column.numeric.min)}, max ${formatNumber(column.numeric.max)}, mean ${formatNumber(column.numeric.mean)}, median ${formatNumber(column.numeric.median)}`
      : column.date
        ? `${column.date.earliest.slice(0, 10)} to ${column.date.latest.slice(0, 10)}`
        : "Not applicable";
    lines.push(
      `| ${escapeTableCell(column.name)} | ${column.inferredType} | ${column.missingCount} (${column.missingPercentage.toFixed(1)}%) | ${column.uniqueCount} | ${summary} |`,
    );
  });

  lines.push("", "## Findings", "");
  if (report.issues.length === 0) {
    lines.push(
      "No built-in quality indicators were detected. This does not guarantee that the dataset is error-free.",
    );
  } else {
    report.issues.forEach((issue) => {
      lines.push(
        `### ${issue.severity.toUpperCase()}: ${issue.title}`,
        "",
        issue.description,
        "",
        `Suggested review: ${issue.recommendation}`,
        "",
      );
    });
  }

  if (report.parsingErrors.length > 0) {
    lines.push("## Parsing details", "");
    report.parsingErrors.forEach((error) => {
      lines.push(`- ${error.row ? `Row ${error.row}: ` : ""}${error.message}`);
    });
    lines.push("");
  }

  lines.push(
    "---",
    "",
    "Findings are indicators for review and are not proof that a value is incorrect.",
    "",
  );
  return lines.join("\n");
};
