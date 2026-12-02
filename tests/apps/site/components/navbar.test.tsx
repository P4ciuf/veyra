/**
 * Tests for the shared `Navbar` component.
 *
 * `next/navigation` is mocked at the boundary the component reads: `usePathname`
 * only supplies the active route for `aria-current`. The rest of the component
 * is exercised directly, including the keyboard behavior of the mobile drawer.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Navbar } from "../../../../apps/site/src/components/navbar";

/** Active route controlled by each test through the mocked hook. */
const navState = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({
  usePathname: () => navState.pathname,
}));

afterEach(() => {
  cleanup();
  navState.pathname = "/";
});

describe("Navbar", () => {
  it("renders the home logo link and all primary destinations", () => {
    render(<Navbar />);

    expect(screen.getByRole("link", { name: "Veyra home" }).getAttribute("href")).toBe("/");
    expect(screen.getByRole("link", { name: "Features" }).getAttribute("href")).toBe("/features");
    expect(screen.getByRole("link", { name: "Support" }).getAttribute("href")).toBe("/support");
    expect(screen.getByRole("link", { name: "Docs" }).getAttribute("href")).toBe("/docs");
  });

  it("marks the active destination with aria-current", () => {
    navState.pathname = "/docs/configure-variables";
    render(<Navbar />);

    const desktopDocsLinks = screen.getAllByRole("link", { name: "Docs" });
    expect(desktopDocsLinks.some((link) => link.getAttribute("aria-current") === "page")).toBe(
      true,
    );
  });

  it("shows Submit Bot and a disabled Dashboard action on desktop and mobile", () => {
    render(<Navbar />);

    for (const link of screen.getAllByRole("link", { name: "Submit Bot" })) {
      expect(link.getAttribute("href")).toBe("/docs/submit-a-bot");
    }
    const dashboards = screen.getAllByRole("button", { name: /Dashboard/ });
    expect(dashboards.length).toBeGreaterThan(0);
    for (const button of dashboards) {
      expect(button.getAttribute("aria-disabled")).toBe("true");
      expect(button.hasAttribute("href")).toBe(false);
    }
    expect(screen.queryByRole("link", { name: /pricing/i })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const drawer = screen.getByRole("navigation", { name: "Mobile navigation" });
    expect(drawer.textContent).toContain("Submit Bot");
    expect(drawer.textContent).toContain("Dashboard");
    expect(drawer.querySelector('a[href="/docs/submit-a-bot"]')).toBeTruthy();
  });

  it("opens the drawer with a labelled button and closes it with Escape", () => {
    render(<Navbar />);

    const button = screen.getByRole("button", { name: "Open menu" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("navigation", { name: "Mobile navigation" })).toBeNull();

    fireEvent.click(button);
    expect(screen.getByRole("button", { name: "Close menu" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
    expect(screen.getByRole("navigation", { name: "Mobile navigation" })).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByRole("button", { name: "Open menu" }).getAttribute("aria-expanded")).toBe(
      "false",
    );
    expect(screen.queryByRole("navigation", { name: "Mobile navigation" })).toBeNull();
    expect(document.activeElement).toBe(button);
  });
});
