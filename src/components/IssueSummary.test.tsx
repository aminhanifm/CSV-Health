import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { DataIssue, IssueKind, IssueSeverity } from "../types/profile";
import { IssueSummary } from "./IssueSummary";

const createIssue = (
  id: string,
  severity: IssueSeverity,
  kind: IssueKind,
  title: string,
): DataIssue => ({
  id,
  severity,
  kind,
  title,
  description: `${title} description`,
  recommendation: `${title} recommendation`,
  count: 1,
});

const issues: DataIssue[] = [
  createIssue("structure", "error", "parsing-error", "CSV structure needs review"),
  createIssue("missing-name", "warning", "missing-values", "Missing values in name"),
  createIssue("missing-age", "warning", "missing-values", "Missing values in age"),
  createIssue("duplicates", "warning", "duplicate-rows", "Duplicate rows detected"),
  createIssue("dates", "warning", "inconsistent-dates", "Dates need review"),
  createIssue("outliers", "info", "numerical-outliers", "Unusual numerical values"),
  createIssue("constant", "info", "constant-column", "Status is constant"),
  createIssue("cardinality", "info", "high-cardinality", "High-cardinality text"),
];

describe("IssueSummary", () => {
  it("shows a limited set, the total, and an accessible expansion control", async () => {
    const user = userEvent.setup();
    const { container } = render(<IssueSummary issues={issues} />);

    expect(screen.getByText("8 total findings")).toBeInTheDocument();
    expect(screen.getByText(/matching findings/)).toHaveTextContent(
      "Showing 6 of 8 matching findings (8 total)",
    );
    expect(container.querySelectorAll(".issue-card")).toHaveLength(6);

    const showAllButton = screen.getByRole("button", { name: "Show all 8 findings" });
    expect(showAllButton).toHaveAttribute("aria-expanded", "false");
    showAllButton.focus();
    await user.keyboard("{Enter}");

    expect(showAllButton).toHaveAttribute("aria-expanded", "true");
    expect(showAllButton).toHaveTextContent("Show fewer findings");
    expect(container.querySelectorAll(".issue-card")).toHaveLength(8);
    expect(screen.getByText(/matching findings/)).toHaveTextContent(
      "Showing 8 of 8 matching findings (8 total)",
    );
  });

  it("filters findings by severity while retaining the overall total", async () => {
    const user = userEvent.setup();
    const { container } = render(<IssueSummary issues={issues} />);

    await user.selectOptions(screen.getByLabelText("Severity"), "warning");

    expect(container.querySelectorAll(".issue-card")).toHaveLength(4);
    expect(screen.getByText(/matching findings/)).toHaveTextContent(
      "Showing 4 of 4 matching findings (8 total)",
    );
    expect(screen.getByText("Duplicate rows detected")).toBeInTheDocument();
    expect(screen.queryByText("CSV structure needs review")).not.toBeInTheDocument();
  });

  it("filters findings by category and clears active filters", async () => {
    const user = userEvent.setup();
    const { container } = render(<IssueSummary issues={issues} />);

    await user.selectOptions(screen.getByLabelText("Category"), "missing-values");

    expect(container.querySelectorAll(".issue-card")).toHaveLength(2);
    expect(screen.getByText("Missing values in name")).toBeInTheDocument();
    expect(screen.queryByText("Duplicate rows detected")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByLabelText("Category")).toHaveValue("all");
    expect(screen.getByText(/matching findings/)).toHaveTextContent(
      "Showing 6 of 8 matching findings (8 total)",
    );
  });
});
