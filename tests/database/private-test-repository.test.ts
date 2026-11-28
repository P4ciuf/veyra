/**
 * Tests for `packages/database/src/repository/privateTest.ts`.
 *
 * Prisma delegates are mocked at the lazy-singleton boundary. The assertions pin
 * the relation connect that ties a channel to its category by Discord id, the
 * channels included on category reads, and the `getOrThrow` overloads.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

/** Delegate spies shared by the `vi.mock` factory and the assertions. */
const mocks = vi.hoisted(() => ({
  privateTestCategory: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findFirstOrThrow: vi.fn(),
    delete: vi.fn(),
  },
  privateTestChannel: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findFirstOrThrow: vi.fn(),
    findMany: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("../../packages/database/src/setup.js", () => ({
  prisma: {
    privateTestCategory: mocks.privateTestCategory,
    privateTestChannel: mocks.privateTestChannel,
  },
}));

import {
  createPrivateTestCategory,
  createPrivateTestChannel,
  deletePrivateTestCategory,
  deletePrivateTestChannel,
  findManyPrivateTestChannel,
  findPrivateTestCategory,
  findPrivateTestChannel,
} from "../../packages/database/src/repository/privateTest.js";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("private test writes", () => {
  it("creates a category from its Discord id and owner", async () => {
    mocks.privateTestCategory.create.mockResolvedValue({ discordId: "category-1" });
    const data = { discordId: "category-1", ownerDiscordId: "owner-1" };

    await expect(createPrivateTestCategory(data)).resolves.toEqual({ discordId: "category-1" });
    expect(mocks.privateTestCategory.create).toHaveBeenCalledWith({ data });
  });

  it("connects a new channel to its category by Discord id", async () => {
    mocks.privateTestChannel.create.mockResolvedValue({ discordId: "channel-1" });

    await expect(
      createPrivateTestChannel({ discordId: "channel-1", categoryDiscordId: "category-1" }),
    ).resolves.toEqual({ discordId: "channel-1" });
    expect(mocks.privateTestChannel.create).toHaveBeenCalledWith({
      data: {
        discordId: "channel-1",
        category: { connect: { discordId: "category-1" } },
      },
    });
  });
});

describe("private test reads", () => {
  it("includes channels when finding a category", async () => {
    mocks.privateTestCategory.findFirst.mockResolvedValue({ discordId: "category-1" });

    await expect(findPrivateTestCategory({ discordId: "category-1" })).resolves.toEqual({
      discordId: "category-1",
    });
    expect(mocks.privateTestCategory.findFirst).toHaveBeenCalledWith({
      where: { discordId: "category-1" },
      include: { channels: true },
    });
    expect(mocks.privateTestCategory.findFirstOrThrow).not.toHaveBeenCalled();
  });

  it("uses findFirstOrThrow for a required category", async () => {
    mocks.privateTestCategory.findFirstOrThrow.mockRejectedValue(new Error("Category not found"));

    await expect(findPrivateTestCategory({ discordId: "missing" }, true)).rejects.toThrow(
      "Category not found",
    );
    expect(mocks.privateTestCategory.findFirst).not.toHaveBeenCalled();
  });

  it("finds a channel without including its category", async () => {
    mocks.privateTestChannel.findFirst.mockResolvedValue(null);

    await expect(findPrivateTestChannel({ discordId: "missing" })).resolves.toBeNull();
    expect(mocks.privateTestChannel.findFirst).toHaveBeenCalledWith({
      where: { discordId: "missing" },
    });
  });

  it("uses findFirstOrThrow for a required channel", async () => {
    mocks.privateTestChannel.findFirstOrThrow.mockResolvedValue({ discordId: "channel-1" });

    await expect(findPrivateTestChannel({ discordId: "channel-1" }, true)).resolves.toEqual({
      discordId: "channel-1",
    });
    expect(mocks.privateTestChannel.findFirst).not.toHaveBeenCalled();
  });

  it("forwards the filter to the channel list helper", async () => {
    mocks.privateTestChannel.findMany.mockResolvedValue([]);

    await expect(findManyPrivateTestChannel({ categoryDiscordId: "category-1" })).resolves.toEqual(
      [],
    );
    expect(mocks.privateTestChannel.findMany).toHaveBeenCalledWith({
      where: { categoryDiscordId: "category-1" },
    });
  });
});

describe("private test deletes", () => {
  it("deletes a category by its unique locator", async () => {
    mocks.privateTestCategory.delete.mockResolvedValue({ discordId: "category-1" });

    await expect(deletePrivateTestCategory({ discordId: "category-1" })).resolves.toBeUndefined();
    expect(mocks.privateTestCategory.delete).toHaveBeenCalledWith({
      where: { discordId: "category-1" },
    });
  });

  it("deletes a channel by its unique locator", async () => {
    mocks.privateTestChannel.delete.mockResolvedValue({ discordId: "channel-1" });

    await expect(deletePrivateTestChannel({ id: "row-1" })).resolves.toBeUndefined();
    expect(mocks.privateTestChannel.delete).toHaveBeenCalledWith({ where: { id: "row-1" } });
  });
});
