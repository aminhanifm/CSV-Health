import Papa from "papaparse";
import type { CsvParseError, ParsedCsv } from "../types/profile";

const emptyFileError = (): CsvParseError => ({
  type: "Input",
  code: "EmptyFile",
  message: "The CSV file is empty or contains only whitespace.",
});

const makeUniqueHeaders = (headers: string[]): string[] => {
  const occurrences = new Map<string, number>();

  return headers.map((header, index) => {
    const base = header.trim() || `Unnamed column ${index + 1}`;
    const nextCount = (occurrences.get(base) ?? 0) + 1;
    occurrences.set(base, nextCount);
    return nextCount === 1 ? base : `${base} (${nextCount})`;
  });
};

const isBlankRow = (row: string[]): boolean => row.every((value) => value.trim() === "");

export const parseCsvText = (source: string): ParsedCsv => {
  const text = source.replace(/^\uFEFF/, "");

  if (text.trim() === "") {
    return { headers: [], rows: [], errors: [emptyFileError()], delimiter: "," };
  }

  const result = Papa.parse<string[]>(text, {
    header: false,
    skipEmptyLines: false,
    dynamicTyping: false,
  });
  const parsedRows = result.data.map((row) => row.map((value) => String(value ?? "")));

  if (/\r?\n$/.test(text) && parsedRows.length > 1) {
    const lastRow = parsedRows.at(-1);
    if (lastRow && isBlankRow(lastRow)) parsedRows.pop();
  }

  const rawHeaders = parsedRows.shift() ?? [];
  const papaErrors: CsvParseError[] = result.errors
    .filter((error) => error.code !== "UndetectableDelimiter")
    .map((error) => ({
      type: error.type,
      code: error.code,
      message: error.message,
      row: typeof error.row === "number" ? error.row + 1 : undefined,
    }));

  if (rawHeaders.length === 0 || rawHeaders.every((header) => header.trim() === "")) {
    return {
      headers: [],
      rows: [],
      errors: [
        ...papaErrors,
        {
          type: "Input",
          code: "MissingHeader",
          message: "CSV Health could not find a usable header row.",
        },
      ],
      delimiter: result.meta.delimiter || ",",
    };
  }

  const headers = makeUniqueHeaders(rawHeaders);
  const fieldErrors: CsvParseError[] = [];
  const rows = parsedRows.map((row, index) => {
    if (row.length !== headers.length) {
      const difference = headers.length - row.length;
      fieldErrors.push({
        type: "FieldMismatch",
        code: difference > 0 ? "TooFewFields" : "TooManyFields",
        message:
          difference > 0
            ? `Row ${index + 2} has ${row.length} fields; ${headers.length} were expected.`
            : `Row ${index + 2} has ${row.length} fields; ${headers.length} were expected. Extra fields were ignored.`,
        row: index + 2,
      });
    }

    return Array.from({ length: headers.length }, (_, columnIndex) => row[columnIndex] ?? "");
  });

  return {
    headers,
    rows,
    errors: [...papaErrors, ...fieldErrors],
    delimiter: result.meta.delimiter || ",",
  };
};
