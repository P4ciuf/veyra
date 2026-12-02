/**
 * Tests for the bot submission guide.
 *
 * The submission system is planned, so the page must keep its warning, list
 * the documented review states and avoid stating that a pull request adds a
 * bot to the catalog.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import SubmitABotPage, { metadata } from "../../../../apps/site/src/app/docs/submit-a-bot/page";
import { repositoryUrl } from "../../../../apps/site/src/content/site";

afterEach(() => {
  cleanup();
});

describe("Submit a bot guide", () => {
  it("warns that the system is planned and documents the three review states", () => {
    const { container } = render(<SubmitABotPage />);

    expect(screen.getByRole("heading", { name: "Submit your bot", level: 1 })).toBeTruthy();
    expect(screen.getByText("Planned submission system")).toBeTruthy();
    expect(container.querySelector("aside.vy-note-warning")).toBeTruthy();
    for (const state of ["Pending", "Approved", "Rejected"]) {
      expect(screen.getByText(state)).toBeTruthy();
    }
    expect(screen.getByText(/Catalog submissions are made through the official Veyra website/)).toBeTruthy();
  });

  it("keeps the checklist and links only to existing documentation", () => {
    const { container } = render(<SubmitABotPage />);

    const checklist = screen.getByRole("heading", { name: "Checklist" }).nextElementSibling;
    expect(checklist?.querySelectorAll("li")).toHaveLength(6);
    expect(container.querySelector('a[href="/docs/manifest"]')).toBeTruthy();
    expect(container.querySelector('a[href="/support"]')).toBeTruthy();
    expect(
      container.querySelector(`a[href="${repositoryUrl}/blob/main/docs/ADDING_BOTS.md"]`),
    ).toBeTruthy();
  });

  it("exposes its own canonical route", () => {
    expect(metadata.alternates?.canonical).toBe("/docs/submit-a-bot");
  });
});
