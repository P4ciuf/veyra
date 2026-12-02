/**
 * Tests for the commands documentation skeleton.
 *
 * No command catalog is published, so the page must explain where command
 * documentation comes from instead of listing invented commands.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import CommandsPage, { metadata } from "../../../../apps/site/src/app/docs/commands/page";
import { repositoryUrl } from "../../../../apps/site/src/content/site";

afterEach(() => {
  cleanup();
});

describe("Commands guide", () => {
  it("marks the reference as incomplete and points to the authoritative README rule", () => {
    const { container } = render(<CommandsPage />);

    expect(screen.getByRole("heading", { name: "Commands", level: 1 })).toBeTruthy();
    expect(screen.getByText("Incomplete reference")).toBeTruthy();
    expect(container.querySelector("aside.vy-note-warning")).toBeTruthy();
    expect(screen.getByText(/document all of its real slash and text commands/)).toBeTruthy();
    expect(screen.getByText(/fresh checkout contains no user-facing command modules/)).toBeTruthy();
  });

  it("links only to existing help routes and the published specification", () => {
    const { container } = render(<CommandsPage />);

    expect(container.querySelector('a[href="/docs"]')).toBeTruthy();
    expect(container.querySelector('a[href="/support"]')).toBeTruthy();
    expect(
      container.querySelector(
        `a[href="${repositoryUrl}/blob/main/docs/bot-standard/VBS-SPECIFICATION.md"]`,
      ),
    ).toBeTruthy();
    expect(container.querySelector("ol")).toBeNull();
  });

  it("exposes its own canonical route", () => {
    expect(metadata.alternates?.canonical).toBe("/docs/commands");
  });
});
