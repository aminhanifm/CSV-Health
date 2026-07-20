import type { ColumnProfile, CsvParseError, DataIssue } from "../types/profile";
import { isMissingValue, looksLikeDate, parseDateValue } from "./typeInference";

interface IssueDetectionInput {
  columns: ColumnProfile[];
  columnValues: string[][];
  duplicateRowCount: number;
  emptyRowCount: number;
  parsingErrors: CsvParseError[];
}

export const detectIssues = ({
  columns,
  columnValues,
  duplicateRowCount,
  emptyRowCount,
  parsingErrors,
}: IssueDetectionInput): DataIssue[] => {
  const issues: DataIssue[] = [];

  if (parsingErrors.length > 0) {
    issues.push({
      id: "parsing-errors",
      kind: "parsing-error",
      severity: "error",
      title: "CSV structure needs review",
      description: `${parsingErrors.length} parsing ${parsingErrors.length === 1 ? "problem was" : "problems were"} detected, including malformed quoting or inconsistent field counts.`,
      recommendation:
        "Review the listed row numbers and confirm that delimiters and quotes are balanced.",
      count: parsingErrors.length,
    });
  }

  if (duplicateRowCount > 0) {
    issues.push({
      id: "duplicate-rows",
      kind: "duplicate-rows",
      severity: "warning",
      title: "Duplicate rows detected",
      description: `${duplicateRowCount} ${duplicateRowCount === 1 ? "row repeats" : "rows repeat"} data already present elsewhere in the file.`,
      recommendation: "Confirm whether repeated records are expected before removing them.",
      count: duplicateRowCount,
    });
  }

  if (emptyRowCount > 0) {
    issues.push({
      id: "empty-rows",
      kind: "empty-rows",
      severity: "warning",
      title: "Completely empty rows",
      description: `${emptyRowCount} ${emptyRowCount === 1 ? "row contains" : "rows contain"} no values.`,
      recommendation: "Check whether blank lines are intentional or can be removed before import.",
      count: emptyRowCount,
    });
  }

  columns.forEach((column, index) => {
    const values = columnValues[index] ?? [];
    const presentValues = values.filter((value) => !isMissingValue(value));

    if (column.missingCount > 0 && column.inferredType !== "empty") {
      issues.push({
        id: `missing-${column.index}`,
        kind: "missing-values",
        severity: "warning",
        title: `Missing values in ${column.name}`,
        description: `${column.missingCount} of ${values.length} cells (${column.missingPercentage.toFixed(1)}%) are blank or use a common null marker.`,
        recommendation:
          "Review whether these values are optional and decide how downstream tools should handle them.",
        count: column.missingCount,
        columnName: column.name,
      });
    }

    if (column.inferredType === "empty") {
      issues.push({
        id: `empty-column-${column.index}`,
        kind: "empty-column",
        severity: "warning",
        title: `${column.name} is empty`,
        description: "Every value in this column is blank or uses a common null marker.",
        recommendation:
          "Confirm whether the column is required; otherwise consider excluding it at the source.",
        count: values.length,
        columnName: column.name,
      });
    } else if (column.uniqueCount === 1 && column.nonMissingCount > 1) {
      issues.push({
        id: `constant-${column.index}`,
        kind: "constant-column",
        severity: "info",
        title: `${column.name} is constant`,
        description:
          "Every populated cell contains the same value, so the column adds no variation.",
        recommendation:
          "Keep it if it carries context; otherwise verify that a fixed value is expected.",
        count: column.nonMissingCount,
        columnName: column.name,
      });
    }

    if (column.inferredType === "mixed") {
      issues.push({
        id: `mixed-${column.index}`,
        kind: "mixed-types",
        severity: "warning",
        title: `Mixed data types in ${column.name}`,
        description: "Populated values do not share one consistent type.",
        recommendation:
          "Inspect source formatting and choose the intended type before analysis or import.",
        count: presentValues.length,
        columnName: column.name,
      });
    }

    const dateValues = presentValues.map(parseDateValue).filter((value) => value !== null);
    const invalidDateCount = presentValues.filter(
      (value) => looksLikeDate(value) && parseDateValue(value) === null,
    ).length;
    const dateFormats = new Set(dateValues.map((value) => value.format));
    if (invalidDateCount > 0 || dateFormats.size > 1) {
      const parts = [
        invalidDateCount > 0
          ? `${invalidDateCount} date-like ${invalidDateCount === 1 ? "value is" : "values are"} invalid`
          : undefined,
        dateFormats.size > 1 ? `${dateFormats.size} date formats are mixed` : undefined,
      ].filter(Boolean);
      issues.push({
        id: `dates-${column.index}`,
        kind: "inconsistent-dates",
        severity: "warning",
        title: `Dates need review in ${column.name}`,
        description: `${parts.join(" and ")}.`,
        recommendation: "Standardize valid dates to an unambiguous ISO format such as YYYY-MM-DD.",
        count: invalidDateCount + (dateFormats.size > 1 ? dateValues.length : 0),
        columnName: column.name,
      });
    }

    if ((column.numeric?.outlierCount ?? 0) > 0) {
      issues.push({
        id: `outliers-${column.index}`,
        kind: "numerical-outliers",
        severity: "info",
        title: `Unusual values in ${column.name}`,
        description: `${column.numeric?.outlierCount ?? 0} numerical ${(column.numeric?.outlierCount ?? 0) === 1 ? "value falls" : "values fall"} outside the 1.5× IQR fences.`,
        recommendation:
          "Treat these as review indicators, not errors; unusual values may be legitimate.",
        count: column.numeric?.outlierCount ?? 0,
        columnName: column.name,
      });
    }

    if (
      column.inferredType === "text" &&
      column.nonMissingCount >= 20 &&
      column.cardinalityRatio >= 0.9
    ) {
      issues.push({
        id: `cardinality-${column.index}`,
        kind: "high-cardinality",
        severity: "info",
        title: `High-cardinality text in ${column.name}`,
        description: `${column.uniqueCount} unique values appear across ${column.nonMissingCount} populated cells.`,
        recommendation:
          "This may be an identifier. Confirm before using it for grouping or categories.",
        count: column.uniqueCount,
        columnName: column.name,
      });
    }
  });

  const order = { error: 0, warning: 1, info: 2 } as const;
  return issues.sort((a, b) => order[a.severity] - order[b.severity] || a.id.localeCompare(b.id));
};
