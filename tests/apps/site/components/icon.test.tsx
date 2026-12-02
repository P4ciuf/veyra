/**
 * Tests for the shared decorative `Icon` component.
 *
 * The drawings are intentionally hidden from assistive technology, so the
 * checks focus on the SVG attributes and on each name selecting a distinct
 * drawing instead of on visual appearance.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { Icon, type IconName } from "../../../../apps/site/src/components/icon";

/** Every supported icon drawing. */
const iconNames: IconName[] = ["alert", "book", "close", "external", "info", "menu"];

afterEach(() => {
  cleanup();
});

describe("Icon", () => {
  it.each(iconNames)("renders %s as a hidden, current-color SVG with geometry", (name) => {
    const { container } = render(<Icon name={name} />);
    const svg = container.querySelector("svg");

    expect(svg).toBeTruthy();
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(svg?.getAttribute("focusable")).toBe("false");
    expect(svg?.getAttribute("viewBox")).toBe("0 0 24 24");
    expect(svg?.getAttribute("stroke")).toBe("currentColor");
    expect(svg?.getAttribute("stroke-width")).toBe("1.5");
    expect(svg?.getAttribute("width")).toBe("20");
    expect(svg?.getAttribute("height")).toBe("20");
    expect(svg?.querySelectorAll("path, circle, rect, line").length).toBeGreaterThan(0);
  });

  it("selects a distinct drawing for each name", () => {
    const drawings = iconNames.map((name) => {
      const { container, unmount } = render(<Icon name={name} />);
      const markup = container.querySelector("svg")?.innerHTML;
      unmount();
      return markup;
    });

    expect(new Set(drawings).size).toBe(iconNames.length);
  });

  it("applies an optional class without adding an accessible name", () => {
    const { container } = render(<Icon name="info" className="vy-note-icon" />);
    const svg = container.querySelector("svg");

    expect(svg?.getAttribute("class")).toBe("vy-note-icon");
    expect(svg?.getAttribute("role")).toBeNull();
    expect(svg?.querySelector("title")).toBeNull();
  });
});
