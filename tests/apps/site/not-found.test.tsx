/**
 * Tests for the standard 404 page returned by retired URLs such as `/pricing`.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import NotFound from "../../../apps/site/src/app/not-found.tsx";

afterEach(() => {
  cleanup();
});

describe("404 page", () => {
  it("offers a clear way back without linking to removed routes", () => {
    const { container } = render(<NotFound />);

    expect(screen.getByRole("heading", { level: 1, name: "Page not found" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Go home" }).getAttribute("href")).toBe("/");
    expect(screen.getByRole("link", { name: "Read the docs" }).getAttribute("href")).toBe("/docs");
    expect(container.querySelector('a[href="/pricing"]')).toBeNull();
  });
});
