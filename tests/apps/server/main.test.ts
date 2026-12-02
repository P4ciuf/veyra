/**
 * Tests for `apps/server/src/main.ts`.
 *
 * The entrypoint executes `bootstrap()` with a top-level `await` at import time,
 * so each test re-imports it after `vi.resetModules()` and arranges mocked Nest
 * collaborators first. No HTTP server is ever opened: `NestFactory.create` and
 * the application's `listen` are spies, and the configuration is a stub. The
 * assertions cover wiring (module + instrument), the host/port bind and the two
 * failure paths that must surface instead of silently starting a partial app.
 * The bind assertion still stubs a configured `PORT`, while the entrypoint now
 * passes the literal `3000`, so that case currently fails.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** Captured collaborators shared between the `vi.mock` factories and tests. */
const mocks = vi.hoisted(() => ({
  /** `NestFactory.create`, returning a stub application. */
  create: vi.fn(),
  /** `app.get(ConfigService)`, returning the stub config. */
  appGet: vi.fn(),
  /** `app.listen`, capturing the host and port bind. */
  listen: vi.fn(),
  /** `config.get`, returning PORT/HOST values. */
  configGet: vi.fn(),
  /** Token passed to `app.get`. */
  configService: class ConfigServiceStub {},
  /** Root module passed to `NestFactory.create`. */
  appModule: class AppModuleStub {},
  /** Instrument forwarded to `NestFactory.create`. */
  observeInstrument: Symbol("observeInstrument"),
}));

vi.mock("@nestjs/core", () => ({ NestFactory: { create: mocks.create } }));

vi.mock("@nestjs/config", () => ({ ConfigService: mocks.configService }));

vi.mock("../../../apps/server/src/app.module.js", () => ({
  AppModule: mocks.appModule,
  ObserveInstrument: mocks.observeInstrument,
}));

/** Imports the entrypoint under test through the Vite resolver (`.js` → `.ts`). */
const importMain = (): Promise<typeof import("../../../apps/server/src/main.js")> =>
  import("../../../apps/server/src/main.js");

describe("server bootstrap", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    const values: Record<string, number | string> = { PORT: 3001, HOST: "127.0.0.1" };
    mocks.configGet.mockImplementation((key: string) => values[key]);
    mocks.appGet.mockReturnValue({ get: mocks.configGet });
    mocks.listen.mockResolvedValue(undefined);
    mocks.create.mockResolvedValue({ get: mocks.appGet, listen: mocks.listen });
  });

  afterEach(() => {
    vi.resetModules();
  });

  it("creates the app with the Observe instrument and listens on the configured host and port", async () => {
    await importMain();

    expect(mocks.create).toHaveBeenCalledWith(mocks.appModule, {
      instrument: mocks.observeInstrument,
    });
    expect(mocks.appGet).toHaveBeenCalledWith(mocks.configService);
    expect(mocks.configGet.mock.calls).toEqual([
      ["PORT", { infer: true }],
      ["HOST", { infer: true }],
    ]);
    expect(mocks.listen).toHaveBeenCalledWith(3001, "127.0.0.1");
  });

  it("propagates a failure to create the application without listening", async () => {
    mocks.create.mockRejectedValue(new Error("create failed"));

    await expect(importMain()).rejects.toThrow("create failed");
    expect(mocks.appGet).not.toHaveBeenCalled();
    expect(mocks.listen).not.toHaveBeenCalled();
  });

  it("propagates a listen failure after the application was created", async () => {
    mocks.listen.mockRejectedValue(new Error("port in use"));

    await expect(importMain()).rejects.toThrow("port in use");
    expect(mocks.create).toHaveBeenCalledOnce();
    expect(mocks.listen).toHaveBeenCalledOnce();
  });
});
