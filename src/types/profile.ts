export type InferredType = "text" | "number" | "boolean" | "date" | "empty" | "mixed";

export type IssueSeverity = "info" | "warning" | "error";

export type IssueKind =
  | "missing-values"
  | "duplicate-rows"
  | "empty-rows"
  | "empty-column"
  | "constant-column"
  | "mixed-types"
  | "inconsistent-dates"
  | "numerical-outliers"
  | "high-cardinality"
  | "parsing-error";

export interface CsvParseError {
  type: string;
  code: string;
  message: string;
  row?: number;
}

export interface ParsedCsv {
  headers: string[];
  rows: string[][];
  errors: CsvParseError[];
  delimiter: string;
}

export interface FileMetadata {
  name: string;
  size: number;
}

export interface CommonValue {
  value: string;
  count: number;
}

export interface NumericStatistics {
  min: number;
  max: number;
  mean: number;
  median: number;
  q1: number;
  q3: number;
  outlierCount: number;
}

export interface DateStatistics {
  earliest: string;
  latest: string;
}

export interface ColumnProfile {
  index: number;
  name: string;
  inferredType: InferredType;
  missingCount: number;
  missingPercentage: number;
  nonMissingCount: number;
  uniqueCount: number;
  cardinalityRatio: number;
  exampleValues: string[];
  commonValues: CommonValue[];
  numeric?: NumericStatistics;
  date?: DateStatistics;
}

export interface DataIssue {
  id: string;
  kind: IssueKind;
  severity: IssueSeverity;
  title: string;
  description: string;
  recommendation: string;
  count: number;
  columnName?: string;
}

export interface DatasetOverview {
  rowCount: number;
  columnCount: number;
  completeRowCount: number;
  completeRowPercentage: number;
  duplicateRowCount: number;
  emptyRowCount: number;
  totalIssues: number;
  parsingErrorCount: number;
}

export interface DatasetProfile {
  file: FileMetadata;
  overview: DatasetOverview;
  columns: ColumnProfile[];
  issues: DataIssue[];
  parsingErrors: CsvParseError[];
  headers: string[];
  previewRows: string[][];
}

export interface ExportedColumnProfile {
  name: string;
  inferredType: InferredType;
  missingCount: number;
  missingPercentage: number;
  uniqueCount: number;
  numeric?: NumericStatistics;
  date?: DateStatistics;
}

export interface ExportedReport {
  schemaVersion: 1;
  generatedAt: string;
  privacyNote: string;
  file: FileMetadata;
  overview: DatasetOverview;
  columns: ExportedColumnProfile[];
  issues: DataIssue[];
  parsingErrors: CsvParseError[];
}
