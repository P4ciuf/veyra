/**
 * Tests for `database/src/client.ts`, the single relay to this package's
 * custom-output generated Prisma client.
 *
 * The relay is a pure re-export, so the generated module is mocked at the
 * boundary: identity assertions pin that every kind of generated export
 * (namespaces, classes and runtime enums) is forwarded untouched. A second
 * mock records whether the `@prisma/client` facade is ever loaded, because the
 * relay exists precisely to avoid that ungenerated directory.
 */
import { describe, expect, it, vi } from "vitest";

/** Stand-ins shared between the `vi.mock` factories and the assertions. */
const mocks = vi.hoisted(() => ({
  /** Stand-in for the generated `Prisma` namespace. */
  prismaNamespace: { __generatedNamespace: true },
  /** Stand-in for the generated `PrismaClient` class. */
  prismaClient: class GeneratedPrismaClientStub {},
  /** Stand-in for a generated runtime enum, which must survive the relay. */
  userRoles: { ADMIN: "ADMIN", USER: "USER" },
  /** Number of times something imported the `@prisma/client` facade. */
  facadeLoads: 0,
}));

vi.mock("../../packages/database/generated/client/index.js", () => ({
  Prisma: mocks.prismaNamespace,
  PrismaClient: mocks.prismaClient,
  UserRoles: mocks.userRoles,
}));

vi.mock("@prisma/client", () => {
  mocks.facadeLoads += 1;
  return {};
});

describe("generated client relay", () => {
  it("forwards the generated namespace and constructor by identity", async () => {
    const relay = await import("../../packages/database/src/client.js");

    expect(relay.Prisma).toBe(mocks.prismaNamespace);
    expect(relay.PrismaClient).toBe(mocks.prismaClient);
  });

  it("forwards generated runtime values unchanged", async () => {
    const relay = await import("../../packages/database/src/client.js");

    expect(relay.UserRoles).toBe(mocks.userRoles);
    expect(relay.UserRoles.USER).toBe("USER");
  });

  it("never loads the @prisma/client facade", async () => {
    await import("../../packages/database/src/client.js");

    // The facade points at an ungenerated directory with a custom output, so
    // any import of it would break consumers at runtime.
    expect(mocks.facadeLoads).toBe(0);
  });
});
