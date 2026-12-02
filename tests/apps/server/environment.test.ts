/**
 * Tests for the server environment schema in `apps/server/src/config/environment.ts`.
 *
 * The validator is a pure function, so no environment stubs or module mocks are
 * needed: each test passes a raw configuration object and asserts the result.
 * The cases cover the database URL, three OAuth client pairs and the optional
 * Observe keys read through `ConfigService`. The listen port is fixed in
 * `main.ts`, so `PORT` is deliberately ignored by the validator; one case pins
 * that behavior and another checks that several invalid variables are reported
 * together in a single error.
 */
import { describe, expect, it } from "vitest";
import { validateEnvironment } from "../../../apps/server/src/config/environment.js";

/**
 * Required connection and OAuth values consumed by the API.
 * Wrapped in spaces to verify the validator trims every string it reads.
 */
const credentials = {
  DATABASE_CONNECTION_STRING: " postgresql://user@localhost:5432/veyra ",
  DISCORD_CLIENT_ID: " discord-id ",
  DISCORD_CLIENT_SECRET: " discord-secret ",
  GITHUB_CLIENT_ID: " github-id ",
  GITHUB_CLIENT_SECRET: " github-secret ",
  GOOGLE_CLIENT_ID: " google-id ",
  GOOGLE_CLIENT_SECRET: " google-secret ",
} as const;

/** Optional Observe values read by the instrumentation factory. */
const observeCredentials = {
  OBSERVE_APP_KEY: " key ",
  OBSERVE_APP_SECRET: " secret ",
  OBSERVE_SERVICE_ID: " api-dev ",
} as const;

describe("validateEnvironment", () => {
  it("applies production-safe defaults", () => {
    expect(validateEnvironment({})).toEqual({
      DATABASE_CONNECTION_STRING: undefined,
      DISCORD_CLIENT_ID: undefined,
      DISCORD_CLIENT_SECRET: undefined,
      GITHUB_CLIENT_ID: undefined,
      GITHUB_CLIENT_SECRET: undefined,
      GOOGLE_CLIENT_ID: undefined,
      GOOGLE_CLIENT_SECRET: undefined,
      HOST: "0.0.0.0",
      NODE_ENV: "production",
      OBSERVE_APP_KEY: undefined,
      OBSERVE_APP_SECRET: undefined,
      OBSERVE_SERVICE_ID: "api",
    });
  });

  it("accepts and normalizes explicit values", () => {
    const config = validateEnvironment({
      ...credentials,
      ...observeCredentials,
      NODE_ENV: "development",
      HOST: " 127.0.0.1 ",
    });

    expect(config).toMatchObject({
      NODE_ENV: "development",
      HOST: "127.0.0.1",
      DATABASE_CONNECTION_STRING: "postgresql://user@localhost:5432/veyra",
      DISCORD_CLIENT_ID: "discord-id",
      DISCORD_CLIENT_SECRET: "discord-secret",
      GITHUB_CLIENT_ID: "github-id",
      GITHUB_CLIENT_SECRET: "github-secret",
      GOOGLE_CLIENT_ID: "google-id",
      GOOGLE_CLIENT_SECRET: "google-secret",
      OBSERVE_APP_KEY: "key",
      OBSERVE_APP_SECRET: "secret",
      OBSERVE_SERVICE_ID: "api-dev",
    });
  });

  it("treats blank credentials as absent and defaults the Observe service id", () => {
    const config = validateEnvironment({
      DATABASE_CONNECTION_STRING: "   ",
      DISCORD_CLIENT_ID: "",
      DISCORD_CLIENT_SECRET: "\t",
      GITHUB_CLIENT_ID: " ",
      GITHUB_CLIENT_SECRET: "",
      GOOGLE_CLIENT_ID: "\n",
      GOOGLE_CLIENT_SECRET: "   ",
      OBSERVE_APP_KEY: " ",
      OBSERVE_APP_SECRET: "\t",
      OBSERVE_SERVICE_ID: "   ",
    });

    for (const key of Object.keys(credentials)) {
      expect(config[key as keyof typeof credentials]).toBeUndefined();
    }
    expect(config.OBSERVE_APP_KEY).toBeUndefined();
    expect(config.OBSERVE_APP_SECRET).toBeUndefined();
    expect(config.OBSERVE_SERVICE_ID).toBe("api");
  });

  it.each(["staging", "PRODUCTION", "dev"])("rejects unsupported NODE_ENV %s", (value) => {
    expect(() => validateEnvironment({ NODE_ENV: value })).toThrow(
      "NODE_ENV must be one of development, production, test",
    );
  });

  it("rejects a non-string HOST", () => {
    expect(() => validateEnvironment({ HOST: 123 })).toThrow("HOST must be a string");
  });

  it("rejects non-string credential values", () => {
    expect(() => validateEnvironment({ DISCORD_CLIENT_ID: 42 })).toThrow(
      "DISCORD_CLIENT_ID must be a string",
    );
    expect(() => validateEnvironment({ GITHUB_CLIENT_SECRET: 42 })).toThrow(
      "GITHUB_CLIENT_SECRET must be a string",
    );
  });

  it("reports all invalid variables in a single error", () => {
    expect(() =>
      validateEnvironment({ NODE_ENV: "staging", HOST: 123, DISCORD_CLIENT_ID: 42 }),
    ).toThrow(
      /NODE_ENV must be one of.*; HOST must be a string; DISCORD_CLIENT_ID must be a string/,
    );
  });

  it("ignores PORT because the listen port is fixed in main.ts", () => {
    expect(() => validateEnvironment({ PORT: "70000" })).not.toThrow();
    expect(validateEnvironment({ PORT: "70000" })).not.toHaveProperty("PORT");
  });
});
