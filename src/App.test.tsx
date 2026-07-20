import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

beforeEach(() => {
  window.scrollTo = vi.fn();
});

describe("CSV Health application", () => {
  it("loads the sample dataset, shows results, and resets", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("link", { name: "View CSV Health source on GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/aminhanifm/CSV-Health",
    );

    await user.click(screen.getByRole("button", { name: "Try the sample dataset" }));
    expect(await screen.findByRole("heading", { name: "sample-orders.csv" })).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "auto" });
    expect(screen.getByText("What deserves a closer look")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View CSV Health source on GitHub" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Start over" }));
    expect(screen.getByRole("heading", { name: /Know your data/ })).toBeInTheDocument();
  });

  it("reports an invalid file type", async () => {
    const user = userEvent.setup({ applyAccept: false });
    const { container } = render(<App />);
    const input = container.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();

    await user.upload(
      input as HTMLInputElement,
      new File(["not csv"], "notes.txt", { type: "text/plain" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Choose a file with a .csv extension.",
    );
  });

  it("loads a valid uploaded CSV", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    const input = container.querySelector<HTMLInputElement>('input[type="file"]');
    const file = new File(["name,age\nAda,36"], "people.csv", { type: "text/csv" });

    await user.upload(input as HTMLInputElement, file);
    expect(await screen.findByRole("heading", { name: "people.csv" })).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "auto" });
    expect(screen.getByText(/1 rows/)).toBeInTheDocument();
  });
});
