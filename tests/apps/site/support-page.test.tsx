/**
 * Tests for the support page.
 *
 * The page must present both documented support channels and state that an
 * account is required for website tickets. No unpublished route or invite is
 * allowed to become a clickable link.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import SupportPage from "../../../apps/site/src/app/support/page.tsx";

afterEach(() => {
  cleanup();
});

describe("Support page", () => {
  it("describes both support channels and the registration requirement", () => {
    render(<SupportPage />);

    expect(screen.getByRole("heading", { name: "Official Discord server" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Website ticket" })).toBeTruthy();
    expect(
      screen.getByText(/An account \(registration\) is required to open a ticket on the website\./),
    ).toBeTruthy();
  });

  it("marks every unpublished destination as a placeholder, not a link", () => {
    const { container } = render(<SupportPage />);

    expect(screen.getAllByText(/Placeholder —/).length).toBeGreaterThanOrEqual(4);
    for (const placeholder of container.querySelectorAll(".vy-placeholder")) {
      expect(placeholder.querySelector("a")).toBeNull();
    }
    const hrefs = Array.from(container.querySelectorAll("a")).map((a) => a.getAttribute("href"));
    expect(hrefs.length).toBeGreaterThan(0);
    expect(hrefs.every((href) => href?.startsWith("https://github.com/P4ciuf/veyra"))).toBe(true);
    expect(hrefs.some((href) => href?.includes("/register"))).toBe(false);
    expect(hrefs.some((href) => href?.includes("/ticket"))).toBe(false);
    expect(hrefs.some((href) => href?.includes("discord.gg"))).toBe(false);
  });
});
