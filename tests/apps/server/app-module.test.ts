/**
 * Tests for `apps/server/src/app.module.ts`.
 *
 * The module is declaration-only wiring, so the Nest decorators and the three
 * framework modules it composes are replaced with recorders: the assertions pin
 * the public contract (controller, provider, global config validation and the
 * Observe factory) without starting an HTTP server or an observability agent.
 * Calling the captured factory directly also verifies that telemetry settings
 * come from `ConfigService` rather than `process.env` at definition time.
 */
import { describe, expect, it, vi } from "vitest";
import { ConfigModule, ConfigService } from "@nestjs/config";

/** Captured values shared between the mock factories and the assertions. */
const mocks = vi.hoisted(() => ({
  /** Argument passed to `@Module(...)`. */
  moduleMetadata: undefined as Record<string, unknown> | undefined,
  /** Argument passed to `ConfigModule.forRoot(...)`. */
  configOptions: undefined as Record<string, unknown> | undefined,
  /** Argument passed to `ObserveModule.forRootAsync(...)`. */
  observeOptions: undefined as Record<string, unknown> | undefined,
  /** Value returned by `ObserveModule.forRootAsync(...)`. */
  observeModule: {},
  /** Instrument token exported alongside `ObserveModule`. */
  observeInstrument: Symbol("observeInstrument"),
}));

vi.mock("@nestjs/common", () => ({
  Module: (metadata: Record<string, unknown>) => (target: unknown) => {
    mocks.moduleMetadata = metadata;
    return target;
  },
  Controller: () => (target: unknown) => target,
  Get: () => (_target: unknown, _key: string, descriptor: PropertyDescriptor) => descriptor,
  Injectable: () => (target: unknown) => target,
}));

vi.mock("@nestjs/config", () => ({
  ConfigModule: {
    forRoot: (options: Record<string, unknown>) => {
      mocks.configOptions = options;
      return "ConfigModule";
    },
  },
  ConfigService: class ConfigServiceStub {},
}));

vi.mock("@nestjs/observe", () => ({
  createObserveModule: () => ({
    ObserveModule: {
      forRootAsync: (options: Record<string, unknown>) => {
        mocks.observeOptions = options;
        return mocks.observeModule;
      },
    },
    ObserveInstrument: mocks.observeInstrument,
  }),
}));

import { AppController } from "../../../apps/server/src/app.controller.js";
import {
  AppModule,
  ObserveInstrument,
  ObserveModule,
} from "../../../apps/server/src/app.module.js";
import { AppService } from "../../../apps/server/src/app.service.js";
import { validateEnvironment } from "../../../apps/server/src/config/environment.js";

/** Signature of the factory recorded by `ObserveModule.forRootAsync`. */
type ObserveFactory = (config: {
  get: (key: string, options?: unknown) => unknown;
}) => Record<string, unknown>;

/**
 * Returns the captured Observe factory so it can be exercised with a stub config.
 *
 * @returns The `useFactory` callback passed to `forRootAsync`
 */
function observeFactory(): ObserveFactory {
  expect(mocks.observeOptions).toBeDefined();
  return mocks.observeOptions!.useFactory as ObserveFactory;
}

describe("AppModule", () => {
  it("registers the controller and the service as providers", () => {
    expect(AppModule).toBeTypeOf("function");
    expect(mocks.moduleMetadata?.controllers).toEqual([AppController]);
    expect(mocks.moduleMetadata?.providers).toEqual([AppService]);
  });

  it("loads a global ConfigModule that validates the environment once", () => {
    expect(mocks.configOptions).toEqual({ isGlobal: true, validate: validateEnvironment });
    expect(mocks.moduleMetadata?.imports).toContain("ConfigModule");
  });

  it("configures Observe asynchronously from ConfigService", () => {
    expect(mocks.observeOptions?.imports).toEqual([ConfigModule]);
    expect(mocks.observeOptions?.inject).toEqual([ConfigService]);
    expect(mocks.moduleMetadata?.imports).toContain(mocks.observeModule);
  });

  it("maps Observe settings to their ConfigService keys", () => {
    const values: Record<string, string> = {
      OBSERVE_APP_KEY: "key-1",
      OBSERVE_APP_SECRET: "secret-1",
      OBSERVE_SERVICE_ID: "catalog-api",
    };
    const get = vi.fn((key: string) => values[key]);

    expect(observeFactory()({ get })).toEqual({
      appKey: "key-1",
      appSecret: "secret-1",
      serviceId: "catalog-api",
    });
    expect(get.mock.calls).toEqual([
      ["OBSERVE_APP_KEY", { infer: true }],
      ["OBSERVE_APP_SECRET", { infer: true }],
      ["OBSERVE_SERVICE_ID", { infer: true }],
    ]);
  });

  it("leaves telemetry settings undefined when no Observe credentials are configured", () => {
    const get = vi.fn(() => undefined);

    expect(observeFactory()({ get })).toEqual({
      appKey: undefined,
      appSecret: undefined,
      serviceId: undefined,
    });
  });

  it("exports the Observe module and instrument used by the bootstrap", () => {
    expect(ObserveModule).toHaveProperty("forRootAsync", expect.any(Function));
    expect(ObserveInstrument).toBe(mocks.observeInstrument);
  });
});
