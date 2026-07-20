import type {
  ColumnProfile,
  CommonValue,
  DatasetProfile,
  FileMetadata,
  ParsedCsv,
} from "../types/profile";
import { detectIssues } from "./issueDetection";
import { parseCsvText } from "./parser";
import { calculateNumericStatistics } from "./statistics";
import { inferColumnType, isMissingValue, parseDateValue, parseNumberValue } from "./typeInference";

const percentage = (count: number, total: number): number =>
  total === 0 ? 0 : (count / total) * 100;

const collectCommonValues = (values: string[]): CommonValue[] => {
  const counts = new Map<string, number>();
  values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
    .slice(0, 5);
};

const buildColumnProfile = (name: string, index: number, values: string[]): ColumnProfile => {
  const presentValues = values.filter((value) => !isMissingValue(value));
  const uniqueValues = [...new Set(presentValues)];
  const inferredType = inferColumnType(values);
  const numericValues =
    inferredType === "number"
      ? presentValues.map(parseNumberValue).filter((value): value is number => value !== null)
      : [];
  const dateValues =
    inferredType === "date"
      ? presentValues.map(parseDateValue).filter((value) => value !== null)
      : [];
  const timestamps = dateValues.map((value) => value.timestamp).sort((a, b) => a - b);

  return {
    index,
    name,
    inferredType,
    missingCount: values.length - presentValues.length,
    missingPercentage: percentage(values.length - presentValues.length, values.length),
    nonMissingCount: presentValues.length,
    uniqueCount: uniqueValues.length,
    cardinalityRatio: percentage(uniqueValues.length, presentValues.length) / 100,
    exampleValues: uniqueValues.slice(0, 3),
    commonValues: collectCommonValues(presentValues),
    numeric: calculateNumericStatistics(numericValues),
    date:
      timestamps.length > 0
        ? {
            earliest: new Date(timestamps[0] ?? 0).toISOString(),
            latest: new Date(timestamps.at(-1) ?? 0).toISOString(),
          }
        : undefined,
  };
};

const normalizedRowKey = (row: string[]): string =>
  JSON.stringify(row.map((value) => value.trim()));

export const profileParsedCsv = (parsed: ParsedCsv, file: FileMetadata): DatasetProfile => {
  const columnValues = parsed.headers.map((_, index) => parsed.rows.map((row) => row[index] ?? ""));
  const columns = parsed.headers.map((header, index) =>
    buildColumnProfile(header, index, columnValues[index] ?? []),
  );
  const emptyRowCount = parsed.rows.filter((row) => row.every(isMissingValue)).length;
  const completeRowCount = parsed.rows.filter(
    (row) => row.length === parsed.headers.length && row.every((value) => !isMissingValue(value)),
  ).length;
  const seenRows = new Set<string>();
  let duplicateRowCount = 0;
  parsed.rows.forEach((row) => {
    const key = normalizedRowKey(row);
    if (seenRows.has(key)) duplicateRowCount += 1;
    else seenRows.add(key);
  });

  const issues = detectIssues({
    columns,
    columnValues,
    duplicateRowCount,
    emptyRowCount,
    parsingErrors: parsed.errors,
  });

  return {
    file,
    overview: {
      rowCount: parsed.rows.length,
      columnCount: parsed.headers.length,
      completeRowCount,
      completeRowPercentage: percentage(completeRowCount, parsed.rows.length),
      duplicateRowCount,
      emptyRowCount,
      totalIssues: issues.length,
      parsingErrorCount: parsed.errors.length,
    },
    columns,
    issues,
    parsingErrors: parsed.errors,
    headers: parsed.headers,
    previewRows: parsed.rows.slice(0, 100),
  };
};

export const profileCsvText = (text: string, file: FileMetadata): DatasetProfile =>
  profileParsedCsv(parseCsvText(text), file);
