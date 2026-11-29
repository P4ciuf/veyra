/**
 * Tests for `apps/server/src/app.controller.ts`.
 *
 * The controller's only responsibility is to delegate to `AppService`, so the
 * service is replaced by a stub and the framework decorators are no-ops. This
 * keeps the test at the boundary the controller actually owns: the `GET /`
 * payload it returns for a given service response.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("@nestjs/common", () => ({
  Controller: () => (target: unknown) => target,
  Get: () => (_target: unknown, _key: string, descriptor: PropertyDescriptor) => descriptor,
  // app.controller.ts imports app.service.ts, whose class carries this decorator.
  Injectable: () => (target: unknown) => target,
}));

import { AppController } from "../../../apps/server/src/app.controller.js";
import type { AppService } from "../../../apps/server/src/app.service.js";

describe("AppController", () => {
  it("returns the service greeting unchanged", () => {
    const getHello = vi.fn().mockReturnValue("Hello World!");
    const controller = new AppController({ getHello } as unknown as AppService);

    expect(controller.getHello()).toBe("Hello World!");
    expect(getHello).toHaveBeenCalledOnce();
  });

  it("does not add, trim or transform the service response", () => {
    const getHello = vi.fn().mockReturnValue("  custom payload  ");
    const controller = new AppController({ getHello } as unknown as AppService);

    expect(controller.getHello()).toBe("  custom payload  ");
  });
});
