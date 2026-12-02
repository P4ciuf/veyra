/**
 * Tests for the "add a bot" documentation page.
 *
 * The distribution flow is documented but not shipped, so the page must state
 * that explicitly and must not imply a working catalog or wizard.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import AddABotPage, { metadata } from "../../../../apps/site/src/app/docs/add-a-bot/page";

afterEach(() => {
  cleanup();
});

describe("Add a bot guide", () => {
  it("shows the warning and the seven documented flow steps", () => {
    const { container } = render(<AddABotPage />);

    expect(screen.getByRole("heading", { name: "Add a bot to your server", level: 1 })).toBeTruthy();
    expect(screen.getByText("Incomplete guide")).toBeTruthy();
    expect(container.querySelector("aside.vy-note-warning")).toBeTruthy();
    const steps = container.querySelector("ol");
    expect(steps?.querySelectorAll("li")).toHaveLength(7);
    expect(steps?.textContent).toContain("72 hours");
  });

  it("describes privacy rules and links only to existing routes", () => {
    const { container } = render(<AddABotPage />);

    expect(screen.getByRole("heading", { name: "Your values stay private" })).toBeTruthy();
    expect(screen.getByText(/not written to logs/)).toBeTruthy();
    expect(container.querySelector('a[href="/docs/configure-variables"]')).toBeTruthy();
    expect(container.querySelector('a[href="/support"]')).toBeTruthy();
    expect(container.querySelector('a[href^="/catalog"]')).toBeNull();
  });

  it("exposes its own canonical route", () => {
    expect(metadata.alternates?.canonical).toBe("/docs/add-a-bot");
  });
});
