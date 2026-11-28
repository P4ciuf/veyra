/**
 * Tests for the NextAuth-owned repositories in `packages/database`.
 *
 * Prisma delegates are mocked at the lazy-singleton boundary: the assertions
 * cover relation connects, composite unique keys, `getOrThrow` overloads and the
 * safe selects that keep OAuth tokens, session tokens and verification tokens
 * inside the database layer.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

/** Delegate spies shared by the `vi.mock` factory and the assertions. */
const mocks = vi.hoisted(() => ({
  account: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findFirstOrThrow: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  session: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findFirstOrThrow: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  verificationToken: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findFirstOrThrow: vi.fn(),
    findMany: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("../../packages/database/src/setup.js", () => ({
  prisma: {
    account: mocks.account,
    session: mocks.session,
    verificationToken: mocks.verificationToken,
  },
}));

import {
  safeAccountSelect,
  safeSessionSelect,
  safeVerificationTokenSelect,
} from "../../packages/database/src/types/auth.js";
import {
  createAccount,
  createSession,
  createVerificationToken,
  deleteAccount,
  deleteSession,
  deleteVerificationToken,
  findAccount,
  findManyAccounts,
  findManySessions,
  findManyVerificationTokens,
  findSession,
  findVerificationToken,
  updateAccount,
  updateSession,
} from "../../packages/database/src/repository/auth.js";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("safe auth projections", () => {
  it("never selects OAuth credentials", () => {
    for (const credential of ["refresh_token", "access_token", "id_token", "session_state"]) {
      expect(safeAccountSelect).not.toHaveProperty(credential);
    }
  });

  it("never selects session or verification tokens", () => {
    expect(safeSessionSelect).not.toHaveProperty("sessionToken");
    expect(safeVerificationTokenSelect).not.toHaveProperty("token");
  });
});

describe("account repository", () => {
  it("connects a new identity to its user and selects no credentials", async () => {
    mocks.account.create.mockResolvedValue({ provider: "github" });

    await createAccount({
      userId: "user-1",
      type: "oauth",
      provider: "github",
      providerAccountId: "octocat",
      access_token: "secret-token",
    });

    expect(mocks.account.create).toHaveBeenCalledWith({
      data: {
        type: "oauth",
        provider: "github",
        providerAccountId: "octocat",
        access_token: "secret-token",
        user: { connect: { id: "user-1" } },
      },
      select: safeAccountSelect,
    });
  });

  it("uses the safe select for single and list reads", async () => {
    mocks.account.findFirst.mockResolvedValue(null);
    mocks.account.findMany.mockResolvedValue([]);

    await expect(findAccount({ provider: "github" })).resolves.toBeNull();
    await findManyAccounts({ userId: "user-1" });

    expect(mocks.account.findFirst).toHaveBeenCalledWith({
      where: { provider: "github" },
      select: safeAccountSelect,
    });
    expect(mocks.account.findMany).toHaveBeenCalledWith({
      where: { userId: "user-1" },
      select: safeAccountSelect,
    });
  });

  it("switches to findFirstOrThrow when requested", async () => {
    mocks.account.findFirstOrThrow.mockResolvedValue({ provider: "discord" });

    await expect(findAccount({ provider: "discord" }, true)).resolves.toEqual({
      provider: "discord",
    });
    expect(mocks.account.findFirst).not.toHaveBeenCalled();
  });

  it("addresses updates and deletes by the composite provider key", async () => {
    mocks.account.update.mockResolvedValue({ provider: "github" });
    mocks.account.delete.mockResolvedValue({ provider: "github" });
    const key = { provider: "github", providerAccountId: "octocat" };

    await updateAccount(key, { scope: "read:user" });
    await expect(deleteAccount(key)).resolves.toBeUndefined();

    expect(mocks.account.update).toHaveBeenCalledWith({
      where: { provider_providerAccountId: key },
      data: { scope: "read:user" },
      select: safeAccountSelect,
    });
    expect(mocks.account.delete).toHaveBeenCalledWith({
      where: { provider_providerAccountId: key },
    });
  });
});

describe("session repository", () => {
  it("connects a new session to its user and selects no token", async () => {
    mocks.session.create.mockResolvedValue({ userId: "user-1" });
    const expires = new Date("2030-01-01T00:00:00.000Z");

    await createSession({ userId: "user-1", sessionToken: "secret-session", expires });

    expect(mocks.session.create).toHaveBeenCalledWith({
      data: {
        sessionToken: "secret-session",
        expires,
        user: { connect: { id: "user-1" } },
      },
      select: safeSessionSelect,
    });
  });

  it("finds and lists sessions through the safe select", async () => {
    mocks.session.findFirst.mockResolvedValue(null);
    mocks.session.findMany.mockResolvedValue([]);

    await expect(findSession({ userId: "user-1" })).resolves.toBeNull();
    await findManySessions({ userId: "user-1" });

    expect(mocks.session.findFirst).toHaveBeenCalledWith({
      where: { userId: "user-1" },
      select: safeSessionSelect,
    });
    expect(mocks.session.findMany).toHaveBeenCalledWith({
      where: { userId: "user-1" },
      select: safeSessionSelect,
    });
  });

  it("throws on a missing session when requested", async () => {
    mocks.session.findFirstOrThrow.mockRejectedValue(new Error("Session not found"));

    await expect(findSession({ sessionToken: "missing" }, true)).rejects.toThrow(
      "Session not found",
    );
  });

  it("updates and deletes by the unique session token", async () => {
    mocks.session.update.mockResolvedValue({ userId: "user-1" });
    mocks.session.delete.mockResolvedValue({ userId: "user-1" });
    const expires = new Date("2030-01-01T00:00:00.000Z");

    await updateSession("secret-session", { expires });
    await expect(deleteSession("secret-session")).resolves.toBeUndefined();

    expect(mocks.session.update).toHaveBeenCalledWith({
      where: { sessionToken: "secret-session" },
      data: { expires },
      select: safeSessionSelect,
    });
    expect(mocks.session.delete).toHaveBeenCalledWith({
      where: { sessionToken: "secret-session" },
    });
  });
});

describe("verification-token repository", () => {
  it("creates a token row without returning the token", async () => {
    mocks.verificationToken.create.mockResolvedValue({ identifier: "user@example.com" });

    await createVerificationToken({
      identifier: "user@example.com",
      token: "secret-token",
      expires: new Date("2030-01-01T00:00:00.000Z"),
    });

    expect(mocks.verificationToken.create).toHaveBeenCalledWith({
      data: {
        identifier: "user@example.com",
        token: "secret-token",
        expires: new Date("2030-01-01T00:00:00.000Z"),
      },
      select: safeVerificationTokenSelect,
    });
  });

  it("finds and lists token rows without exposing the token", async () => {
    mocks.verificationToken.findFirst.mockResolvedValue(null);
    mocks.verificationToken.findMany.mockResolvedValue([]);

    await expect(findVerificationToken({ identifier: "user@example.com" })).resolves.toBeNull();
    await findManyVerificationTokens({ identifier: "user@example.com" });

    expect(mocks.verificationToken.findFirst).toHaveBeenCalledWith({
      where: { identifier: "user@example.com" },
      select: safeVerificationTokenSelect,
    });
    expect(mocks.verificationToken.findMany).toHaveBeenCalledWith({
      where: { identifier: "user@example.com" },
      select: safeVerificationTokenSelect,
    });
  });

  it("deletes by the composite identifier/token key", async () => {
    mocks.verificationToken.delete.mockResolvedValue({ identifier: "user@example.com" });
    const key = { identifier: "user@example.com", token: "secret-token" };

    await expect(deleteVerificationToken(key)).resolves.toBeUndefined();

    expect(mocks.verificationToken.delete).toHaveBeenCalledWith({
      where: { identifier_token: key },
    });
  });
});
