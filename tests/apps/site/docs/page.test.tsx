/**
 * Tests for the docs landing page.
 *
 * The page is generated from the shared docs registry; these checks pin that
 * the registry is used and that unfinished guides are labelled instead of
 * presenting invented steps as complete.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import DocsIndexPage from "../../../../apps/site/src/app/docs/page.tsx";
import { docsSections } from "../../../../apps/site/src/content/docs-nav";

afterEach(() => {
  cleanup();
});

describe("Docs index", () => {
  it("renders every registered guide", () => {
    render(<DocsIndexPage />);

    for (const section of docsSections) {
      expect(screen.getByRole("heading", { name: section.title })).toBeTruthy();
      for (const page of section.pages) {
        expect(screen.getByRole("link", { name: page.label }).getAttribute("href")).toBe(page.href);
      }
    }
  });

  it("marks incomplete and planned guides and stays user-facing", () => {
    const { container } = render(<DocsIndexPage />);

    expect(screen.getAllByText(/incomplete documentation/).length).toBeGreaterThan(0);
    expect(screen.getByText(/planned documentation/)).toBeTruthy();
    expect(container.textContent).not.toMatch(/Prisma|nginx|DATABASE_CONNECTION_STRING/);
  });
});
