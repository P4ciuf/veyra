/**
 * Tests for `packages/database/src/repository/warn.ts`.
 *
 * Prisma delegates are mocked at the lazy-singleton boundary. The assertions pin
 * that a warning is created from its participants and reason, that reads switch
 * between `findFirst` and `findFirstOrThrow`, and that deletion uses the numeric
 * primary key.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

/** Delegate spies shared by the `vi.mock` factory and the assertions. */
const mocks = vi.hoisted(() => ({
  warn: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findFirstOrThrow: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("../../packages/database/src/setup.js", () => ({
  prisma: { warn: mocks.warn },
}));

import { createWarn, deleteWarn, findWarn } from "../../packages/database/src/repository/warn.js";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createWarn", () => {
  it("forwards the staff member, warned user and reason", async () => {
    mocks.warn.create.mockResolvedValue({ id: 1 });
    const data = {
      warnAddByDiscordUserId: "staff-1",
      warnedDiscordUserId: "user-1",
      reason: "spam",
    };

    await expect(createWarn(data)).resolves.toEqual({ id: 1 });
    expect(mocks.warn.create).toHaveBeenCalledWith({ data });
  });
});

describe("findWarn", () => {
  it("uses findFirst by default and returns null when no warning matches", async () => {
    mocks.warn.findFirst.mockResolvedValue(null);

    await expect(findWarn({ warnedDiscordUserId: "user-1" })).resolves.toBeNull();
    expect(mocks.warn.findFirst).toHaveBeenCalledWith({
      where: { warnedDiscordUserId: "user-1" },
    });
    expect(mocks.warn.findFirstOrThrow).not.toHaveBeenCalled();
  });

  it("uses findFirstOrThrow when the caller requires a warning", async () => {
    mocks.warn.findFirstOrThrow.mockResolvedValue({ id: 1 });

    await expect(findWarn({ id: 1 }, true)).resolves.toEqual({ id: 1 });
    expect(mocks.warn.findFirstOrThrow).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(mocks.warn.findFirst).not.toHaveBeenCalled();
  });
});

describe("deleteWarn", () => {
  it("deletes by the numeric primary key", async () => {
    mocks.warn.delete.mockResolvedValue({ id: 1 });

    await expect(deleteWarn(1)).resolves.toBeUndefined();
    expect(mocks.warn.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });
});
