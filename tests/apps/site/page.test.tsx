/**
 * Tests for `apps/site/src/app/(home)/page.tsx`.
 *
 * The landing page is a server component, but it is rendered in jsdom so the
 * public copy, internal links and the reviews disclosure can be asserted with
 * accessible queries. The pragma is local to this file so the rest of the suite
 * keeps using the cheaper node environment.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import Home from "../../../apps/site/src/app/(home)/page.tsx";

afterEach(() => {
  // Vitest globals are off, so the testing library's automatic cleanup hook
  // never registers; without it renders leak into the next test's queries.
  cleanup();
});

describe("Home page", () => {
  it("renders the product promise and the early-development status", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Open-source bots, ready to run, easy to trust.",
      }),
    ).toBeTruthy();
    expect(screen.getByText(/Early development/)).toBeTruthy();
    expect(
      screen.getByText(/catalog, accounts and distribution flow are being built/i),
    ).toBeTruthy();
  });

  it("links to the main public sections", () => {
    render(<Home />);

    expect(screen.getByRole("link", { name: "Explore features" }).getAttribute("href")).toBe(
      "/features",
    );
    expect(screen.getByRole("link", { name: "Read the docs" }).getAttribute("href")).toBe("/docs");
    expect(screen.getByRole("link", { name: "See support options" }).getAttribute("href")).toBe(
      "/support",
    );
  });

  it("renders the documented flow as five ordered, card-styled steps", () => {
    const { container } = render(<Home />);

    const flow = screen
      .getByRole("heading", { name: "The documented distribution flow" })
      .closest("section");
    const steps = flow?.querySelector("ol.vy-steps");
    expect(steps).toBeTruthy();
    expect(steps?.children.length).toBe(5);
    for (const step of Array.from(steps?.children ?? [])) {
      expect(step.classList.contains("vy-card")).toBe(true);
      expect(step.querySelector("h3.vy-h3")).toBeTruthy();
    }
    expect(container.querySelector('a[href="/pricing"]')).toBeNull();
  });

  it("labels the reviews section as placeholder content", () => {
    render(<Home />);

    expect(screen.getByRole("heading", { name: "Reviews" })).toBeTruthy();
    expect(screen.getByText(/no published review data yet/i)).toBeTruthy();
    expect(screen.getAllByText(/Placeholder/).length).toBeGreaterThan(0);
  });
});
