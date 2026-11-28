/**
 * Tests for `database/prisma.config.ts`, the configuration consumed by the
 * Prisma 7 CLI.
 *
 * The module calls `defineConfig()` at import time, so every test re-imports it
 * with `vi.resetModules()` after arranging the environment. `@prisma/config` is
 * mocked to capture the object the CLI would receive. The datasource URL is read
 * from `DATABASE_CONNECTION_STRING` supplied by the process environment (Compose
 * or the host shell), not from a package-local `.env` file.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

/** Mock collaborator shared between the `vi.mock` factory and the tests. */
const mocks = vi.hoisted(() => ({
  /** Identity implementation: records the object the CLI would receive. */
  defineConfig: vi.fn((config: unknown) => config),
}));

vi.mock("@prisma/config", () => ({ defineConfig: mocks.defineConfig }));

/** Imports the module under test through the Vite resolver (`.js` → `.ts`). */
const importConfig = (): Promise<unknown> => import("../../packages/database/prisma.config.js");

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  vi.clearAllMocks();
});

describe("prisma.config", () => {
  it("points the Prisma CLI at the schema and migrations directory", async () => {
    await importConfig();

    expect(mocks.defineConfig).toHaveBeenCalledWith(
      expect.objectContaining({
        schema: "prisma",
        migrations: { path: "prisma/migrations" },
      }),
    );
  });

  it("reads the datasource URL from DATABASE_CONNECTION_STRING", async () => {
    vi.stubEnv("DATABASE_CONNECTION_STRING", "postgresql://user:password@localhost:5432/veyra");

    await importConfig();

    expect(mocks.defineConfig).toHaveBeenCalledWith(
      expect.objectContaining({
        datasource: { url: "postgresql://user:password@localhost:5432/veyra" },
      }),
    );
  });

  it("leaves the datasource URL undefined when it is not configured", async () => {
    // Save and restore: deleting a real process property must not leak to
    // other tests if the key is present in the surrounding environment.
    const savedUrl = process.env.DATABASE_CONNECTION_STRING;
    Reflect.deleteProperty(process.env, "DATABASE_CONNECTION_STRING");

    try {
      await importConfig();

      expect(mocks.defineConfig).toHaveBeenCalledWith(
        expect.objectContaining({ datasource: { url: undefined } }),
      );
    } finally {
      if (savedUrl !== undefined) process.env.DATABASE_CONNECTION_STRING = savedUrl;
    }
  });
});
