/**
 * Tests for `database/src/env.ts`.
 *
 * `ENV` is built once at module load, so every test re-imports the module with
 * `vi.resetModules()` after arranging the process environment. The import
 * specifier must be a literal string: variable specifiers bypass the Vite
 * resolver and cannot map the `.js` extension onto the `.ts` source.
 *
 * `env.ts` only snapshots `process.env`, so no filesystem or dotenv boundary
 * needs mocking: each test arranges the environment and re-imports the module.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

/** Imports the module under test through the Vite resolver (`.js` → `.ts`). */
const importEnv = (): Promise<typeof import("../../packages/database/src/env.js")> =>
  import("../../packages/database/src/env.js");

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("ENV", () => {
  it("maps DATABASE_CONNECTION_STRING from the process environment", async () => {
    vi.stubEnv("DATABASE_CONNECTION_STRING", "postgres://user:password@localhost:5432/veyra");

    const { ENV } = await importEnv();

    expect(ENV.databaseUrl).toBe("postgres://user:password@localhost:5432/veyra");
  });

  it("leaves databaseUrl undefined when it is not configured", async () => {
    // Save and restore: deleting a real process property must not leak to
    // other tests if the key is present in the surrounding environment.
    const savedUrl = process.env.DATABASE_CONNECTION_STRING;
    Reflect.deleteProperty(process.env, "DATABASE_CONNECTION_STRING");

    try {
      const { ENV } = await importEnv();

      expect(ENV.databaseUrl).toBeUndefined();
    } finally {
      if (savedUrl !== undefined) process.env.DATABASE_CONNECTION_STRING = savedUrl;
    }
  });

  it("snapshots the connection string at import time", async () => {
    vi.stubEnv("DATABASE_CONNECTION_STRING", "postgres://user:password@localhost:5432/veyra");

    const { ENV } = await importEnv();
    vi.stubEnv("DATABASE_CONNECTION_STRING", "postgres://other@localhost:5432/other");

    expect(ENV.databaseUrl).toBe("postgres://user:password@localhost:5432/veyra");
  });
});
