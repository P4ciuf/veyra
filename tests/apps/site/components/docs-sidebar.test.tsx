/**
 * Tests for the shared docs sidebar.
 *
 * `usePathname` is mocked at the framework boundary so the active-item contract
 * can be checked for a nested documentation route without a Next.js router.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { DocsSidebar } from "../../../../apps/site/src/components/docs-sidebar";
import { docsSections } from "../../../../apps/site/src/content/docs-nav";

/** Active route controlled by each test through the mocked hook. */
const navState = vi.hoisted(() => ({ pathname: "/docs" }));

vi.mock("next/navigation", () => ({
  usePathname: () => navState.pathname,
}));

afterEach(() => {
  cleanup();
  navState.pathname = "/docs";
});

describe("DocsSidebar", () => {
  it("renders the registered groups in both navigation containers", () => {
    render(<DocsSidebar />);

    expect(screen.getByRole("navigation", { name: "Documentation" })).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Documentation menu" })).toBeTruthy();
    for (const section of docsSections) {
      expect(screen.getAllByRole("heading", { name: section.title }).length).toBeGreaterThan(0);
    }
  });

  it("marks the current page with aria-current on a nested route", () => {
    navState.pathname = "/docs/manifest";
    render(<DocsSidebar />);

    const currentLinks = screen.getAllByRole("link", { name: "The veyra.json manifest" });
    expect(currentLinks.length).toBeGreaterThan(0);
    for (const link of currentLinks) {
      expect(link.getAttribute("aria-current")).toBe("page");
    }
  });
});
