/**
 * Tests for the shared `PageHeader` component.
 *
 * Every non-home page must expose exactly one h1; the optional eyebrow and the
 * richer description node are checked separately.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { PageHeader } from "../../../../apps/site/src/components/page-header";

afterEach(() => {
  cleanup();
});

describe("PageHeader", () => {
  it("renders the eyebrow, one h1 and the description in the shared container", () => {
    const { container } = render(
      <PageHeader eyebrow="Platform" title="Features" description="Introductory text" />,
    );

    expect(screen.getByText("Platform").className).toBe("vy-eyebrow");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Features" }).className).toBe("vy-h1");
    expect(container.querySelector(".vy-page-description")?.textContent).toBe("Introductory text");
    expect(container.querySelector(".vy-container")).toBeTruthy();
  });

  it("omits the eyebrow when absent and accepts a rich description", () => {
    const { container } = render(
      <PageHeader title="Legal and policies" description={<strong>Important</strong>} />,
    );

    expect(container.querySelector(".vy-eyebrow")).toBeNull();
    expect(screen.getByRole("heading", { name: "Legal and policies" })).toBeTruthy();
    expect(
      container.querySelector(".vy-page-description")?.querySelector("strong")?.textContent,
    ).toBe("Important");
  });
});
