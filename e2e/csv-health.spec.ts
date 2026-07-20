import { expect, test } from "@playwright/test";

test("loads the sample, explores results, exports, and resets", async ({ page }) => {
  await page.goto("/");
  const sourceLink = page.getByRole("link", { name: "View CSV Health source on GitHub" });
  await expect(sourceLink).toHaveAttribute("href", "https://github.com/aminhanifm/CSV-Health");
  await page.getByRole("button", { name: "Try the sample dataset" }).click();

  await expect(page.getByRole("heading", { name: "sample-orders.csv" })).toBeVisible();
  await expect(page.getByText("What deserves a closer look")).toBeVisible();
  await expect(page.getByText(/total findings/)).toBeVisible();
  await expect(sourceLink).toBeVisible();

  const showAllFindings = page.getByRole("button", { name: /Show all \d+ findings/ });
  await expect(showAllFindings).toHaveAttribute("aria-expanded", "false");
  await showAllFindings.click();
  await expect(page.getByRole("button", { name: "Show fewer findings" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );

  await page.getByLabel("Category").selectOption("missing-values");
  await expect(page.getByText(/matching findings/)).toContainText("total");
  await expect(page.getByText("Missing values in customer_region")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();

  await page.getByRole("tab", { name: /Columns/ }).click();
  await expect(page.getByRole("heading", { name: "Inspect every field" })).toBeVisible();
  await page.getByRole("button", { name: "View details for unit_price" }).click();
  await expect(page.getByRole("heading", { name: "Numerical summary" })).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Markdown" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("sample-orders-health-report.md");

  await page.getByRole("button", { name: "Start over" }).click();
  await expect(page.getByRole("heading", { name: /Know your data/ })).toBeVisible();
});

test("uploads and analyzes a valid CSV", async ({ page }) => {
  await page.goto("/");
  await page.locator('input[type="file"]').setInputFiles({
    name: "people.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("name,age,joined\nAda,36,2025-01-01\nGrace,,2025-01-02"),
  });

  await expect(page.getByRole("heading", { name: "people.csv" })).toBeVisible();
  await expect(page.getByText("Missing values in age")).toBeVisible();
  await page.getByRole("tab", { name: "Data preview" }).click();
  await expect(page.getByRole("columnheader", { name: "joined" })).toBeVisible();
});

test("handles invalid files", async ({ page }) => {
  await page.goto("/");
  await page.locator('input[type="file"]').setInputFiles({
    name: "notes.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("not a csv"),
  });

  await expect(page.getByRole("alert")).toContainText("Choose a file with a .csv extension.");
});
