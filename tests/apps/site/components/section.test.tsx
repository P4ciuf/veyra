/**
 * Tests for the shared `Section` component.
 *
 * A section always has an h2 and a centered container, while the eyebrow,
 * description and anchor id are optional.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Section } from "../../../../apps/site/src/components/section";

afterEach(() => {
  cleanup();
});

describe("Section", () => {
  it("renders the anchor, heading block and children", () => {
    const { container } = render(
      <Section id="status" eyebrow="Status" title="What exists today" description="A sentence">
        <p>Section body</p>
      </Section>,
    );

    const section = container.querySelector("section");
    expect(section?.getAttribute("id")).toBe("status");
    expect(section?.className).toBe("vy-section");
    expect(screen.getByText("Status").className).toBe("vy-eyebrow");
    expect(screen.getByRole("heading", { name: "What exists today" }).className).toBe("vy-h2");
    expect(container.querySelector(".vy-section-description")?.textContent).toBe("A sentence");
    expect(screen.getByText("Section body")).toBeTruthy();
    expect(container.querySelector(".vy-section > .vy-container")).toBeTruthy();
  });

  it("omits optional header parts and the anchor when not supplied", () => {
    const { container } = render(
      <Section title="License">
        <span>Body</span>
      </Section>,
    );

    const section = container.querySelector("section");
    expect(section?.hasAttribute("id")).toBe(false);
    expect(container.querySelector(".vy-eyebrow")).toBeNull();
    expect(container.querySelector(".vy-section-description")).toBeNull();
    expect(screen.getByRole("heading", { name: "License" })).toBeTruthy();
    expect(screen.getByText("Body")).toBeTruthy();
  });
});
