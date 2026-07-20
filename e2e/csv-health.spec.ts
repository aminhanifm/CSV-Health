import { expect, test } from "@playwright/test";

test("loads the sample, explores results, exports, and resets", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try the sample dataset" }).click();

  await expect(page.getByRole("heading", { name: "sample-orders.csv" })).toBeVisible();
  await expect(page.getByText("What deserves a closer look")).toBeVisible();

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
