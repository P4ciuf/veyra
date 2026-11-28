/**
 * Tests for `packages/database/src/repository/distribution.ts`.
 *
 * The lazy Prisma singleton is the only external boundary and is replaced with
 * delegate spies, so no database or generated client is needed. `Date.now` is
 * pinned because the repository derives the 72-hour link expiry at write time;
 * the assertions pin the exact relation connects and the expiry calculation.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** Delegate spies shared by the `vi.mock` factory and the assertions. */
const mocks = vi.hoisted(() => ({
  distribution: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findFirstOrThrow: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("../../packages/database/src/setup.js", () => ({
  prisma: { distribution: mocks.distribution },
}));

import {
  createDistribution,
  deleteDistribution,
  findDistribution,
} from "../../packages/database/src/repository/distribution.js";

/** Fixed instant used for every expiry calculation in this suite. */
const NOW = Date.parse("2026-11-28T12:00:00.000Z");
/** Expiry that must be persisted 72 hours after `NOW`. */
const EXPIRES_AT = new Date(NOW + 72 * 60 * 60 * 1000);

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(Date, "now").mockReturnValue(NOW);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("createDistribution", () => {
  it("connects the bot, version and user and stores a 72-hour expiry", async () => {
    mocks.distribution.create.mockResolvedValue({ id: "dist-1" });

    await expect(
      createDistribution({
        botId: "bot-1",
        versionId: "version-1",
        userId: "user-1",
        displayName: "Helper",
        description: "A helper bot",
        packagePath: "packages/helper.zip",
      }),
    ).resolves.toEqual({ id: "dist-1" });

    expect(mocks.distribution.create).toHaveBeenCalledWith({
      data: {
        displayName: "Helper",
        description: "A helper bot",
        packagePath: "packages/helper.zip",
        expiresAt: EXPIRES_AT,
        bot: { connect: { id: "bot-1" } },
        version: { connect: { id: "version-1" } },
        user: { connect: { id: "user-1" } },
      },
    });
  });

  it("omits the user relation for anonymous downloads", async () => {
    mocks.distribution.create.mockResolvedValue({ id: "dist-2" });

    await createDistribution({
      botId: "bot-1",
      versionId: "version-1",
      packagePath: "packages/helper.zip",
    });

    expect(mocks.distribution.create).toHaveBeenCalledWith({
      data: {
        packagePath: "packages/helper.zip",
        expiresAt: EXPIRES_AT,
        bot: { connect: { id: "bot-1" } },
        version: { connect: { id: "version-1" } },
      },
    });
  });
});

describe("findDistribution", () => {
  it("uses findFirst by default and returns null when nothing matches", async () => {
    mocks.distribution.findFirst.mockResolvedValue(null);

    await expect(findDistribution({ userId: "user-1" })).resolves.toBeNull();
    expect(mocks.distribution.findFirst).toHaveBeenCalledWith({ where: { userId: "user-1" } });
    expect(mocks.distribution.findFirstOrThrow).not.toHaveBeenCalled();
  });

  it("uses findFirstOrThrow when the caller requires a distribution", async () => {
    mocks.distribution.findFirstOrThrow.mockResolvedValue({ id: "dist-1" });

    await expect(findDistribution({ id: "dist-1" }, true)).resolves.toEqual({ id: "dist-1" });
    expect(mocks.distribution.findFirstOrThrow).toHaveBeenCalledWith({ where: { id: "dist-1" } });
    expect(mocks.distribution.findFirst).not.toHaveBeenCalled();
  });

  it("propagates the not-found error from findFirstOrThrow", async () => {
    mocks.distribution.findFirstOrThrow.mockRejectedValue(new Error("Distribution not found"));

    await expect(findDistribution({ id: "missing" }, true)).rejects.toThrow(
      "Distribution not found",
    );
  });
});

describe("deleteDistribution", () => {
  it("deletes by the unique locator and resolves to nothing", async () => {
    mocks.distribution.delete.mockResolvedValue({ id: "dist-1" });

    await expect(deleteDistribution({ id: "dist-1" })).resolves.toBeUndefined();
    expect(mocks.distribution.delete).toHaveBeenCalledWith({ where: { id: "dist-1" } });
  });
});
