/**
 * Tests for the shared `/docs` layout.
 *
 * `usePathname` is mocked because the nested sidebar reads the active route;
 * the layout itself is rendered directly and its reading column is checked.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import DocsLayout from "../../../../apps/site/src/app/docs/layout";

/** Active route controlled through the mocked navigation hook. */
const navState = vi.hoisted(() => ({ pathname: "/docs" }));

vi.mock("next/navigation", () => ({
  usePathname: () => navState.pathname,
}));

afterEach(() => {
  cleanup();
  navState.pathname = "/docs";
});

describe("Docs layout", () => {
  it("renders the sidebar beside a single reading article for the active page", () => {
    const { container } = render(
      <DocsLayout>
        <h1>Active guide</h1>
        <p>Guide body</p>
      </DocsLayout>,
    );

    expect(container.querySelector(".vy-container.vy-docs-layout")).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Documentation" })).toBeTruthy();
    const article = container.querySelector("article.vy-docs-article.vy-prose");
    expect(article).toBeTruthy();
    expect(article?.querySelector("h1")?.textContent).toBe("Active guide");
    expect(article?.querySelector("p")?.textContent).toBe("Guide body");
  });

  it("keeps the active route available to the sidebar links", () => {
    navState.pathname = "/docs/manifest";
    render(<DocsLayout>Section body</DocsLayout>);

    const currentLinks = screen.getAllByRole("link", { name: "The veyra.json manifest" });
    expect(currentLinks.length).toBeGreaterThan(0);
    for (const link of currentLinks) {
      expect(link.getAttribute("aria-current")).toBe("page");
    }
  });
});
