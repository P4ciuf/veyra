/**
 * Tests for the shared `Footer` component.
 *
 * The footer links come from one content registry, so the assertions check the
 * rendered contract: project groups, the license, and the private security
 * channel documented in `SECURITY.md`.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Footer } from "../../../../apps/site/src/components/footer";

afterEach(() => {
  cleanup();
});

describe("Footer", () => {
  it("renders the grouped destinations and the project identity", () => {
    render(<Footer />);

    expect(screen.getByRole("contentinfo")).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Footer: Product" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Submit a bot" }).getAttribute("href")).toBe(
      "/docs/submit-a-bot",
    );
    expect(screen.getByRole("link", { name: "Veyra home" }).getAttribute("href")).toBe("/");
    expect(screen.queryByRole("link", { name: /pricing/i })).toBeNull();
  });

  it("links to the license and to private vulnerability reporting", () => {
    render(<Footer />);

    expect(screen.getByRole("link", { name: "Apache-2.0 license" }).getAttribute("href")).toBe(
      "https://github.com/P4ciuf/veyra/blob/main/LICENSE",
    );
    expect(
      screen.getByRole("link", { name: "Report a vulnerability privately" }).getAttribute("href"),
    ).toBe("https://github.com/P4ciuf/veyra/security/advisories/new");
  });

  it("labels external links and opens them in a new tab", () => {
    render(<Footer />);

    const roadmap = screen.getByRole("link", { name: "Roadmap (opens in a new tab)" });
    expect(roadmap.getAttribute("target")).toBe("_blank");
    expect(roadmap.getAttribute("rel")).toBe("noopener noreferrer");
  });
});
