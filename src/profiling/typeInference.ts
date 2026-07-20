import type { InferredType } from "../types/profile";

const missingTokens = new Set(["", "na", "n/a", "null"]);
const booleanTokens = new Set(["true", "false", "yes", "no", "y", "n"]);

export const isMissingValue = (value: string): boolean =>
  missingTokens.has(value.trim().toLowerCase());

export const parseNumberValue = (value: string): number | null => {
  const trimmed = value.trim();
  const simpleNumber = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
  const groupedNumber = /^[+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/;

  if (!simpleNumber.test(trimmed) && !groupedNumber.test(trimmed)) return null;
  const parsed = Number(trimmed.replaceAll(",", ""));
  return Number.isFinite(parsed) ? parsed : null;
};

export interface ParsedDateValue {
  timestamp: number;
  format: "iso" | "year-first-slash" | "month-first-slash";
}

const validDateParts = (year: number, month: number, day: number): boolean => {
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
};

export const parseDateValue = (value: string): ParsedDateValue | null => {
  const trimmed = value.trim();
  const isoMatch =
    /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/.exec(
      trimmed,
    );
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    if (!validDateParts(year, month, day)) return null;
    if (!isoMatch[4]) {
      return { timestamp: Date.UTC(year, month - 1, day), format: "iso" };
    }
    const normalized = trimmed.replace(" ", "T");
    const timestamp = Date.parse(
      /(?:Z|[+-]\d{2}:?\d{2})$/.test(normalized) ? normalized : `${normalized}Z`,
    );
    return Number.isFinite(timestamp) ? { timestamp, format: "iso" } : null;
  }

  const yearFirst = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(trimmed);
  if (yearFirst) {
    const year = Number(yearFirst[1]);
    const month = Number(yearFirst[2]);
    const day = Number(yearFirst[3]);
    return validDateParts(year, month, day)
      ? { timestamp: Date.UTC(year, month - 1, day), format: "year-first-slash" }
      : null;
  }

  const monthFirst = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (monthFirst) {
    const month = Number(monthFirst[1]);
    const day = Number(monthFirst[2]);
    const year = Number(monthFirst[3]);
    return validDateParts(year, month, day)
      ? { timestamp: Date.UTC(year, month - 1, day), format: "month-first-slash" }
      : null;
  }

  return null;
};

export const looksLikeDate = (value: string): boolean =>
  /^\d{4}[-/]\d{1,2}[-/]\d{1,2}(?:[T ].*)?$/.test(value.trim()) ||
  /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(value.trim());

export const inferValueType = (value: string): Exclude<InferredType, "empty" | "mixed"> => {
  const normalized = value.trim().toLowerCase();
  if (booleanTokens.has(normalized)) return "boolean";
  if (parseNumberValue(value) !== null) return "number";
  if (parseDateValue(value) !== null) return "date";
  return "text";
};

export const inferColumnType = (values: string[]): InferredType => {
  const presentValues = values.filter((value) => !isMissingValue(value));
  if (presentValues.length === 0) return "empty";

  const types = new Set(presentValues.map(inferValueType));
  return types.size === 1 ? ([...types][0] ?? "text") : "mixed";
};
