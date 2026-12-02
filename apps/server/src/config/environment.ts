/** Runtime modes accepted by the API configuration. */
export type ApiNodeEnv = "development" | "production" | "test";

/**
 * Environment-derived configuration exposed through `ConfigService`.
 *
 * Every key consumed by `ConfigService.get` must appear here so Nest can infer
 * its value type. Credentials are typed as strings to keep Nest's accessor types
 * simple, but `validateEnvironment` returns `undefined` for absent or blank
 * values: validation normalizes them instead of rejecting them, so development
 * runs need no telemetry or database connection. `ConfigModule` injects the
 * validated object into `ConfigService`. `PORT` is deliberately absent: the
 * server's listen port is currently fixed in `main.ts`.
 */
export interface ApiConfig {
  /** PostgreSQL connection string consumed by the `database` workspace package; may be absent locally. */
  DATABASE_CONNECTION_STRING: string;

  /** Discord application ID validated for presence; no current route consumes it. */
  DISCORD_CLIENT_ID: string;
  /** Discord OAuth client secret validated for presence; no current route consumes it. */
  DISCORD_CLIENT_SECRET: string;

  /** GitHub OAuth client ID validated for presence; no current route consumes it. */
  GITHUB_CLIENT_ID: string;
  /** GitHub OAuth client secret validated for presence; no current route consumes it. */
  GITHUB_CLIENT_SECRET: string;

  /** Google OAuth client ID validated for presence; no current route consumes it. */
  GOOGLE_CLIENT_ID: string;
  /** Google OAuth client secret validated for presence; no current route consumes it. */
  GOOGLE_CLIENT_SECRET: string;

  /** Interface the HTTP server binds to; defaults to `0.0.0.0` for containers. */
  HOST: string;
  /** Runtime mode; defaults to `production`. */
  NODE_ENV: ApiNodeEnv;

  /** Observe ingestion key; telemetry stays unconnected when it is absent. */
  OBSERVE_APP_KEY?: string;
  /** Observe ingestion secret paired with `OBSERVE_APP_KEY`. */
  OBSERVE_APP_SECRET?: string;
  /** Service name reported to Observe; defaults to `api`. */
  OBSERVE_SERVICE_ID: string;
}

/** Runtime modes accepted by the validator, used to build one aggregated error. */
const NODE_ENVS: readonly string[] = ["development", "production", "test"];

/**
 * Reads a trimmed, non-empty environment value.
 *
 * @param source - Raw environment object supplied by `ConfigModule`
 * @param key - Variable name to read
 * @param errors - Collector that receives a message for non-string values
 * @returns The trimmed value, or `undefined` when absent or blank
 */
function readString(
  source: Record<string, unknown>,
  key: string,
  errors: string[],
): string | undefined {
  const value = source[key];
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") {
    errors.push(`${key} must be a string`);
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Validates and normalizes the process environment for `ConfigModule.forRoot`.
 *
 * Only the variables this app owns are validated; `ConfigModule` still exposes
 * other `process.env` values to consumers. Blank credentials become `undefined`
 * instead of empty strings. `NODE_ENV`, `HOST` and `OBSERVE_SERVICE_ID` fall back
 * to `production`, `0.0.0.0` and `api`. `PORT` is not read: the listen port is
 * fixed in `main.ts`. All validation errors are collected before throwing.
 *
 * @param config - Raw environment variables from `process.env` and `.env` files
 * @returns A typed, normalized configuration object; credentials may be `undefined` at runtime even though the interface types them as strings
 * @throws {Error} When `NODE_ENV` is unsupported or a known variable is not a string; the message lists every collected error
 * @example
 * validateEnvironment({ NODE_ENV: " test ", HOST: " 0.0.0.0 " });
 * // → { NODE_ENV: "test", HOST: "0.0.0.0", OBSERVE_SERVICE_ID: "api",
 * //     DATABASE_CONNECTION_STRING: undefined, DISCORD_CLIENT_ID: undefined, ... }
 */
export function validateEnvironment(config: Record<string, unknown>): ApiConfig {
  const errors: string[] = [];

  const nodeEnv = readString(config, "NODE_ENV", errors) ?? "production";
  if (!NODE_ENVS.includes(nodeEnv)) {
    errors.push(`NODE_ENV must be one of ${NODE_ENVS.join(", ")}`);
  }

  const host = readString(config, "HOST", errors) ?? "0.0.0.0";
  if (host.length === 0) errors.push("HOST must not be empty");

  const databaseUrl = readString(config, "DATABASE_CONNECTION_STRING", errors);
  const discordClientId = readString(config, "DISCORD_CLIENT_ID", errors);
  const discordClientSecret = readString(config, "DISCORD_CLIENT_SECRET", errors);
  const githubClientId = readString(config, "GITHUB_CLIENT_ID", errors);
  const githubClientSecret = readString(config, "GITHUB_CLIENT_SECRET", errors);
  const googleClientId = readString(config, "GOOGLE_CLIENT_ID", errors);
  const googleClientSecret = readString(config, "GOOGLE_CLIENT_SECRET", errors);
  const observeAppKey = readString(config, "OBSERVE_APP_KEY", errors);
  const observeAppSecret = readString(config, "OBSERVE_APP_SECRET", errors);
  const observeServiceId = readString(config, "OBSERVE_SERVICE_ID", errors) ?? "api";

  if (errors.length > 0) {
    throw new Error(`Invalid API environment configuration: ${errors.join("; ")}`);
  }

  // The `as string` casts keep ConfigService accessor types narrow; readString
  // has already normalized absent and blank credentials to `undefined` at runtime.
  return {
    DATABASE_CONNECTION_STRING: databaseUrl as string,

    DISCORD_CLIENT_ID: discordClientId as string,
    DISCORD_CLIENT_SECRET: discordClientSecret as string,

    GITHUB_CLIENT_ID: githubClientId as string,
    GITHUB_CLIENT_SECRET: githubClientSecret as string,

    GOOGLE_CLIENT_ID: googleClientId as string,
    GOOGLE_CLIENT_SECRET: googleClientSecret as string,

    HOST: host as string,
    NODE_ENV: nodeEnv as ApiNodeEnv,
    OBSERVE_APP_KEY: observeAppKey,
    OBSERVE_APP_SECRET: observeAppSecret,
    OBSERVE_SERVICE_ID: observeServiceId,
  };
}
