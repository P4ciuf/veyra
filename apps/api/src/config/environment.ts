/** Runtime modes accepted by the API configuration. */
export type ApiNodeEnv = "development" | "production" | "test";

/**
 * Environment-derived configuration exposed through `ConfigService`.
 *
 * Optional values stay optional on purpose: the API runs without telemetry and
 * without a database connection in development, so neither is a startup
 * requirement. `ConfigModule` injects the validated object into `ConfigService`.
 */
export interface ApiConfig {
  /** Runtime mode; defaults to `production`. */
  NODE_ENV: ApiNodeEnv;
  /** Interface the HTTP server binds to; defaults to `0.0.0.0` for containers. */
  HOST: string;
  /** TCP port the HTTP server listens on; defaults to `3000`. */
  PORT: number;
  /** PostgreSQL connection string consumed by the `database` workspace package. */
  DATABASE_CONNECTION_STRING?: string;
  /** Observe ingestion key; telemetry stays unconnected when it is absent. */
  OBSERVE_APP_KEY?: string;
  /** Observe ingestion secret paired with `OBSERVE_APP_KEY`. */
  OBSERVE_APP_SECRET?: string;
  /** Service name reported to Observe; defaults to `api`. */
  OBSERVE_SERVICE_ID: string;
}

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
 * other `process.env` values to consumers. Blank optional values become
 * `undefined` instead of empty credentials.
 *
 * @param config - Raw environment variables from `process.env` and `.env` files
 * @returns A typed, normalized configuration object
 * @throws {Error} When a known variable has an unsupported value
 * @example
 * validateEnvironment({ PORT: "3001", HOST: "0.0.0.0" });
 * // → { NODE_ENV: "production", HOST: "0.0.0.0", PORT: 3001, ... }
 */
export function validateEnvironment(config: Record<string, unknown>): ApiConfig {
  const errors: string[] = [];

  const nodeEnv = readString(config, "NODE_ENV", errors) ?? "production";
  if (!NODE_ENVS.includes(nodeEnv)) {
    errors.push(`NODE_ENV must be one of ${NODE_ENVS.join(", ")}`);
  }

  const host = readString(config, "HOST", errors) ?? "0.0.0.0";
  if (host.length === 0) errors.push("HOST must not be empty");

  const portValue = readString(config, "PORT", errors) ?? "3000";
  const port = Number(portValue);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push("PORT must be an integer between 1 and 65535");
  }

  const databaseUrl = readString(config, "DATABASE_CONNECTION_STRING", errors);
  const observeAppKey = readString(config, "OBSERVE_APP_KEY", errors);
  const observeAppSecret = readString(config, "OBSERVE_APP_SECRET", errors);
  const observeServiceId = readString(config, "OBSERVE_SERVICE_ID", errors) ?? "api";

  if (errors.length > 0) {
    throw new Error(`Invalid API environment configuration: ${errors.join("; ")}`);
  }

  return {
    NODE_ENV: nodeEnv as ApiNodeEnv,
    HOST: host,
    PORT: port,
    DATABASE_CONNECTION_STRING: databaseUrl,
    OBSERVE_APP_KEY: observeAppKey,
    OBSERVE_APP_SECRET: observeAppSecret,
    OBSERVE_SERVICE_ID: observeServiceId,
  };
}
