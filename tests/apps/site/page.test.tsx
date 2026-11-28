/**
 * Tests for `apps/site/src/app/page.tsx`.
 *
 * With the account APIs removed, the placeholder home page has no interactive
 * controls: the suite pins that it renders the project name and no buttons or
 * links. It stays in the jsdom environment for DOM queries; the pragma is local
 * to this file so the rest of the suite keeps using the cheaper node one.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import Home from "../../../apps/site/src/app/page.tsx";

afterEach(() => {
  // Vitest globals are off, so the testing library's automatic cleanup hook
  // never registers; without an explicit cleanup, renders from one test leak
  // into the queries of the next one.
  cleanup();
});

describe("Home page", () => {
  it("renders the project name and no interactive controls", () => {
    render(<Home />);

    expect(screen.getByRole("heading", { name: "Veyra" })).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });
});
