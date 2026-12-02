/**
 * Tests for the public features page.
 *
 * The page distinguishes shipped foundations from roadmap items, so the checks
 * pin that planned features keep their label and that no unpublished link is
 * presented as available.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import FeaturesPage, { metadata } from "../../../apps/site/src/app/features/page";

afterEach(() => {
  cleanup();
});

describe("Features page", () => {
  it("separates what exists today from the planned features", () => {
    const { container } = render(<FeaturesPage />);

    expect(screen.getByRole("heading", { name: "Features", level: 1 })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "What exists today" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Platform features" })).toBeTruthy();

    const cards = container.querySelectorAll("li.vy-card");
    expect(cards.length).toBeGreaterThanOrEqual(11);
    const planned = container.querySelectorAll(".vy-card-meta");
    expect(planned).toHaveLength(8);
    for (const label of planned) {
      expect(label.textContent).toBe("Planned");
    }
  });

  it("labels the privacy commitments as planned and avoids unpublished links", () => {
    const { container } = render(<FeaturesPage />);

    expect(screen.getByText("Planned behavior")).toBeTruthy();
    expect(screen.getByText(/Download links expire after 72 hours\./)).toBeTruthy();
    expect(container.querySelector('a[href^="/pricing"]')).toBeNull();
    expect(container.querySelector('a[href^="/register"]')).toBeNull();
  });

  it("exposes its own canonical route", () => {
    expect(metadata.alternates?.canonical).toBe("/features");
  });
});
