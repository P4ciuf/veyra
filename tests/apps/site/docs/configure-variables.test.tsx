/**
 * Tests for the environment-variable documentation page.
 *
 * The page mirrors the manifest contract: four value kinds, naming rules and a
 * credential-free example that can be parsed as JSON.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ConfigureVariablesPage, {
  metadata,
} from "../../../../apps/site/src/app/docs/configure-variables/page";

afterEach(() => {
  cleanup();
});

describe("Configure variables guide", () => {
  it("documents the four value kinds in a table", () => {
    const { container } = render(<ConfigureVariablesPage />);

    expect(
      screen.getByRole("heading", { name: "Configure environment variables", level: 1 }),
    ).toBeTruthy();
    expect(screen.getByText("Planned configuration form")).toBeTruthy();
    const rows = container.querySelectorAll("tbody tr");
    expect(rows).toHaveLength(4);
    const tableText = container.querySelector("table")?.textContent ?? "";
    for (const declaration of ["required: true", "required: false", "secret: true"]) {
      expect(tableText).toContain(declaration);
    }
    expect(tableText).toContain("default");
  });

  it("shows a parseable example without real credentials", () => {
    const { container } = render(<ConfigureVariablesPage />);
    const example = container.querySelector("pre code")?.textContent ?? "";
    const parsed = JSON.parse(example) as {
      variables: Array<{ name: string; required: boolean; secret: boolean; default?: string }>;
    };

    expect(parsed.variables).toHaveLength(3);
    expect(parsed.variables.map((variable) => variable.name)).toEqual([
      "API_KEY",
      "CACHE_TTL",
      "WEBHOOK_URL",
    ]);
    expect(parsed.variables[0]).toMatchObject({ required: true, secret: true });
    expect(parsed.variables[1]?.default).toBe("300");
    expect(parsed.variables[2]?.required).toBe(false);
    expect(example).not.toMatch(/sk-|ghp_|xox[baprs]-/);
  });

  it("exposes its own canonical route", () => {
    expect(metadata.alternates?.canonical).toBe("/docs/configure-variables");
  });
});
