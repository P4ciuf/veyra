/**
 * Tests for `apps/server/src/app.service.ts`.
 *
 * Nest's decorators are framework metadata, not behavior under test: they are
 * replaced with no-ops so no Nest application context, reflector or DI container
 * is needed. The assertion targets the only observable behavior — the greeting
 * returned to `AppController`.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("@nestjs/common", () => ({
  Injectable: () => (target: unknown) => target,
}));

import { AppService } from "../../../apps/server/src/app.service.js";

describe("AppService", () => {
  it("returns the plain-text liveness greeting", () => {
    expect(new AppService().getHello()).toBe("Hello World!");
  });
});
