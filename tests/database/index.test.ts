/**
 * Tests for `database/src/index.ts`, the public entry point of the `database`
 * workspace package.
 *
 * The suite imports the barrel by relative path and asserts its re-export
 * contract by identity, the same strategy as the `shared` barrel suite. The
 * two external modules are mocked: the generated client reached through the
 * `src/client.ts` relay, because it is an external boundary and the suite must
 * not depend on `prisma generate` having run, and `@prisma/adapter-pg` because
 * it is a database driver boundary. `src/env.ts` is mocked with a placeholder
 * connection string because the barrel also re-exports the `prisma` singleton
 * from `src/setup.ts`; the singleton is lazy, so no client is constructed until
 * one of its properties is read, but the collaborators still need stand-ins.
 * Argon2 is mocked too: the barrel re-exports the hash helpers, whose native
 * binding is an external boundary.
 */
import { describe, expect, it, vi } from "vitest";

/** Mock exports shared between the `vi.mock` factories and the tests. */
const mocks = vi.hoisted(() => ({
  /** Stand-in for the `Prisma` namespace re-exported by the generated-client relay. */
  prismaNamespace: { __prismaNamespace: true },
  /** Stand-in for `PrismaClient`, also re-exported by the barrel. */
  prismaClient: class PrismaClientStub {},
  /** Constructor stand-in used when the lazy client is first accessed. */
  prismaPg: class PrismaPgStub {},
  /** Env snapshot available to `setup.ts` if a test accesses the client. */
  env: { databaseUrl: "postgres://user:password@localhost:5432/veyra" },
}));

vi.mock("../../packages/database/generated/client/index.js", () => ({
  Prisma: mocks.prismaNamespace,
  PrismaClient: mocks.prismaClient,
}));

vi.mock("@prisma/adapter-pg", () => ({ PrismaPg: mocks.prismaPg }));

vi.mock("../../packages/database/src/env.js", () => ({ ENV: mocks.env }));

vi.mock("argon2", () => ({
  default: { hash: vi.fn(), verify: vi.fn(), argon2id: Symbol("argon2id") },
}));

describe("database entry point", () => {
  it("re-exports the Prisma namespace from the generated-client relay", async () => {
    const { Prisma } = await import("../../packages/database/src/index.js");

    expect(Prisma).toBe(mocks.prismaNamespace);
  });

  it("re-exports the PrismaPg driver adapter from @prisma/adapter-pg", async () => {
    const { PrismaPg } = await import("../../packages/database/src/index.js");

    expect(PrismaPg).toBe(mocks.prismaPg);
  });

  it("re-exports PrismaClient from the generated-client relay", async () => {
    const { PrismaClient } = await import("../../packages/database/src/index.js");

    expect(PrismaClient).toBe(mocks.prismaClient);
  });

  it("re-exports the prisma singleton built by src/setup.ts", async () => {
    const { prisma } = await import("../../packages/database/src/index.js");
    const { prisma: setupPrisma } = await import("../../packages/database/src/setup.js");

    // The barrel forwards the exact lazy singleton from setup.ts, not a new client.
    expect(prisma).toBe(setupPrisma);
    // The proxy target inherits PrismaClient.prototype in setup.ts, so instanceof
    // holds even though no real client has been constructed yet.
    expect(prisma).toBeInstanceOf(mocks.prismaClient);
  });

  it("re-exports the Argon2id helpers from src/hash.ts", async () => {
    const { createHash, verifyHash } = await import("../../packages/database/src/index.js");
    const hash = await import("../../packages/database/src/hash.js");

    expect(createHash).toBe(hash.createHash);
    expect(verifyHash).toBe(hash.verifyHash);
  });

  it("re-exports the catalog-bot repositories and their custom types", async () => {
    const barrel = await import("../../packages/database/src/index.js");
    const repository = await import("../../packages/database/src/repository/bots.js");

    expect(barrel.createBot).toBe(repository.createBot);
    expect(barrel.findBotVersion).toBe(repository.findBotVersion);
    expect(barrel.deleteBotCategory).toBe(repository.deleteBotCategory);
  });

  it("re-exports the authorization and auth repositories", async () => {
    const barrel = await import("../../packages/database/src/index.js");
    const authorization =
      await import("../../packages/database/src/repository/authorizedDeveloper.js");
    const auth = await import("../../packages/database/src/repository/auth.js");

    expect(barrel.createAuthorizationRequest).toBe(authorization.createAuthorizationRequest);
    expect(barrel.findAuthorizationRequest).toBe(authorization.findAuthorizationRequest);
    expect(barrel.createAccount).toBe(auth.createAccount);
    expect(barrel.findSession).toBe(auth.findSession);
    expect(barrel.deleteVerificationToken).toBe(auth.deleteVerificationToken);
  });
});
