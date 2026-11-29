/**
 * Tests for the server environment schema in `apps/server/src/config/environment.ts`.
 *
 * The validator is a pure function, so no environment stubs or module mocks are
 * needed: each test passes a raw configuration object and asserts the result.
 */
import { describe, expect, it } from "vitest";
import { validateEnvironment } from "../../../apps/server/src/config/environment.js";

describe("validateEnvironment", () => {
  it("applies production-safe defaults", () => {
    expect(validateEnvironment({})).toEqual({
      NODE_ENV: "production",
      HOST: "0.0.0.0",
      PORT: 3000,
      DATABASE_CONNECTION_STRING: undefined,
      OBSERVE_APP_KEY: undefined,
      OBSERVE_APP_SECRET: undefined,
      OBSERVE_SERVICE_ID: "api",
    });
  });

  it("accepts and normalizes explicit values", () => {
    const config = validateEnvironment({
      NODE_ENV: "development",
      HOST: " 127.0.0.1 ",
      PORT: " 3001 ",
      DATABASE_CONNECTION_STRING: " postgresql://user@localhost:5432/veyra ",
      OBSERVE_APP_KEY: " key ",
      OBSERVE_APP_SECRET: " secret ",
      OBSERVE_SERVICE_ID: " api-dev ",
    });

    expect(config).toMatchObject({
      NODE_ENV: "development",
      HOST: "127.0.0.1",
      PORT: 3001,
      DATABASE_CONNECTION_STRING: "postgresql://user@localhost:5432/veyra",
      OBSERVE_APP_KEY: "key",
      OBSERVE_APP_SECRET: "secret",
      OBSERVE_SERVICE_ID: "api-dev",
    });
  });

  it("treats blank optional credentials as absent", () => {
    const config = validateEnvironment({
      DATABASE_CONNECTION_STRING: "   ",
      OBSERVE_APP_KEY: "",
      OBSERVE_APP_SECRET: "\t",
    });

    expect(config.DATABASE_CONNECTION_STRING).toBeUndefined();
    expect(config.OBSERVE_APP_KEY).toBeUndefined();
    expect(config.OBSERVE_APP_SECRET).toBeUndefined();
  });

  it.each(["staging", "PRODUCTION", "dev"])("rejects unsupported NODE_ENV %s", (value) => {
    expect(() => validateEnvironment({ NODE_ENV: value })).toThrow(
      "NODE_ENV must be one of development, production, test",
    );
  });

  it.each(["0", "65536", "abc", "3000.5"])("rejects invalid PORT %s", (value) => {
    expect(() => validateEnvironment({ PORT: value })).toThrow(
      "PORT must be an integer between 1 and 65535",
    );
  });

  it("uses the default port when PORT is blank", () => {
    expect(validateEnvironment({ PORT: "  " }).PORT).toBe(3000);
  });

  it("accepts the lowest and highest valid ports", () => {
    expect(validateEnvironment({ PORT: "1" }).PORT).toBe(1);
    expect(validateEnvironment({ PORT: "65535" }).PORT).toBe(65535);
  });

  it("rejects a non-string HOST", () => {
    expect(() => validateEnvironment({ HOST: 123 })).toThrow("HOST must be a string");
  });

  it("reports all invalid variables in a single error", () => {
    expect(() => validateEnvironment({ NODE_ENV: "staging", PORT: "70000" })).toThrow(
      /NODE_ENV must be one of.*; PORT must be an integer/,
    );
  });
});
