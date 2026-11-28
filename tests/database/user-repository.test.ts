/**
 * Tests for `packages/database/src/repository/user.ts`.
 *
 * The lazy Prisma singleton and the Argon2id helpers are the external boundaries:
 * both are mocked so no database or expensive key derivation is performed. The
 * suite pins the security-critical behavior — passwords never reach a query and
 * never leave the layer in a read result — plus the password-change rules and
 * the email-verification reset.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

/** Delegate and hashing spies shared by the mock factories and the assertions. */
const mocks = vi.hoisted(() => ({
  user: {
    create: vi.fn(),
    findFirst: vi.fn(),
    update: vi.fn(),
  },
  createHash: vi.fn(),
  verifyHash: vi.fn(),
}));

vi.mock("../../packages/database/src/setup.js", () => ({
  prisma: { user: mocks.user },
}));

vi.mock("../../packages/database/src/hash.js", () => ({
  createHash: mocks.createHash,
  verifyHash: mocks.verifyHash,
}));

import { createUser, findUser, updateUser } from "../../packages/database/src/repository/user.js";

/** Baseline user row returned by the mocked delegate. */
const userRow = {
  id: "user-1",
  username: "alice",
  email: "alice@example.com",
  passwordHash: "$argon2id$old",
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createUser", () => {
  it("replaces the plaintext password with an Argon2id hash", async () => {
    mocks.createHash.mockResolvedValue("$argon2id$new");
    mocks.user.create.mockResolvedValue({ id: "user-1", username: "alice" });

    await expect(
      createUser({
        username: "alice",
        email: "alice@example.com",
        avatarHash: null,
        avatarUrl: null,
        discordId: "123456789",
        password: "correct horse",
      }),
    ).resolves.toEqual({ id: "user-1", username: "alice" });

    expect(mocks.createHash).toHaveBeenCalledWith("correct horse");
    expect(mocks.user.create).toHaveBeenCalledWith({
      data: {
        username: "alice",
        email: "alice@example.com",
        avatarHash: null,
        avatarUrl: null,
        discordId: "123456789",
        passwordHash: "$argon2id$new",
      },
    });
    expect(JSON.stringify(mocks.user.create.mock.calls[0]![0])).not.toContain("correct horse");
  });
});

describe("findUser", () => {
  it("removes the password hash from the returned row", async () => {
    mocks.user.findFirst.mockResolvedValue(userRow);

    await expect(findUser({ id: "user-1" })).resolves.toEqual({
      id: "user-1",
      username: "alice",
      email: "alice@example.com",
    });
    expect(mocks.user.findFirst).toHaveBeenCalledWith({
      where: { id: "user-1" },
      select: undefined,
    });
  });

  it("returns null when no user matches", async () => {
    mocks.user.findFirst.mockResolvedValue(null);

    await expect(findUser({ id: "missing" })).resolves.toBeNull();
  });

  it("throws for a missing user only when requested", async () => {
    mocks.user.findFirst.mockResolvedValue(null);

    await expect(findUser({ id: "missing" }, { getOrThrow: true })).rejects.toThrow(
      "User not found",
    );
  });

  it("forwards a select but still drops a returned password hash", async () => {
    mocks.user.findFirst.mockResolvedValue({ username: "alice", passwordHash: "$argon2id$old" });

    await expect(findUser({ id: "user-1" }, { select: { username: true } })).resolves.toEqual({
      username: "alice",
    });
    expect(mocks.user.findFirst).toHaveBeenCalledWith({
      where: { id: "user-1" },
      select: { username: true },
    });
  });
});

describe("updateUser", () => {
  beforeEach(() => {
    mocks.user.findFirst.mockResolvedValue(userRow);
    mocks.user.update.mockResolvedValue({ id: "user-1", username: "alice" });
  });

  it("verifies the current password then stores a new hash", async () => {
    mocks.verifyHash.mockResolvedValue(true);
    mocks.createHash.mockResolvedValue("$argon2id$new");

    await expect(
      updateUser("user-1", { actualPassword: "old-secret", newPassword: "new-secret" }),
    ).resolves.toEqual({ id: "user-1", username: "alice" });

    expect(mocks.verifyHash).toHaveBeenCalledWith("old-secret", "$argon2id$old");
    expect(mocks.createHash).toHaveBeenCalledWith("new-secret");
    expect(mocks.user.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: { passwordHash: "$argon2id$new" },
    });
  });

  it("requires both password fields to change a password", async () => {
    await expect(updateUser("user-1", { newPassword: "new-secret" })).rejects.toThrow(
      'To change the "password" field you need to pass both the actualPassword and newPassword data',
    );
    expect(mocks.verifyHash).not.toHaveBeenCalled();
    expect(mocks.user.update).not.toHaveBeenCalled();
  });

  it("rejects an incorrect current password", async () => {
    mocks.verifyHash.mockResolvedValue(false);

    await expect(
      updateUser("user-1", { actualPassword: "wrong", newPassword: "new-secret" }),
    ).rejects.toThrow("actualPassword is incorrect");
    expect(mocks.createHash).not.toHaveBeenCalled();
    expect(mocks.user.update).not.toHaveBeenCalled();
  });

  it("rejects a new password identical to the current one", async () => {
    mocks.verifyHash.mockResolvedValue(true);

    await expect(
      updateUser("user-1", { actualPassword: "same", newPassword: "same" }),
    ).rejects.toThrow("the new password cannot be the same as the current one");
    expect(mocks.createHash).not.toHaveBeenCalled();
  });

  it("clears emailVerified when the email changes", async () => {
    await expect(updateUser("user-1", { email: "new@example.com" })).resolves.toEqual({
      id: "user-1",
      username: "alice",
    });

    expect(mocks.user.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: { email: "new@example.com", emailVerified: null },
    });
    expect(mocks.createHash).not.toHaveBeenCalled();
  });

  it("forwards non-credential fields without touching the password", async () => {
    await updateUser("user-1", { avatarUrl: "https://example.com/avatar.png" });

    expect(mocks.user.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: { avatarUrl: "https://example.com/avatar.png" },
    });
  });
});
