/**
 * Tests for the catalog-bot repositories in `packages/database/src/repository/bots.ts`.
 *
 * The lazy Prisma singleton is the only boundary: it is replaced with delegates
 * whose methods are spies, so the tests pin the exact queries and relation
 * connects without a generated client or a database. The generated Prisma types
 * used by the repository are compile-time only.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

/** Delegate spies shared by the `vi.mock` factory and the assertions. */
const mocks = vi.hoisted(() => ({
  bot: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findFirstOrThrow: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  botCategory: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findFirstOrThrow: vi.fn(),
    findMany: vi.fn(),
    delete: vi.fn(),
  },
  botVersion: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findFirstOrThrow: vi.fn(),
    findMany: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("../../packages/database/src/setup.js", () => ({
  prisma: { bot: mocks.bot, botCategory: mocks.botCategory, botVersion: mocks.botVersion },
}));

import {
  createBot,
  createBotCategory,
  createBotVersion,
  deleteBot,
  deleteBotCategory,
  deleteBotVersion,
  findBot,
  findBotCategory,
  findBotVersion,
  findManyBotCategories,
  findManyBots,
  findManyBotVersions,
  updateBot,
} from "../../packages/database/src/repository/bots.js";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("catalog bot writes", () => {
  it("creates a category from its unique name", async () => {
    mocks.botCategory.create.mockResolvedValue({ id: "cat-1", name: "moderation" });

    await expect(createBotCategory({ name: "moderation" })).resolves.toEqual({
      id: "cat-1",
      name: "moderation",
    });
    expect(mocks.botCategory.create).toHaveBeenCalledWith({ data: { name: "moderation" } });
  });

  it("connects a new bot to its category by name without forwarding the foreign key", async () => {
    mocks.bot.create.mockResolvedValue({ id: "bot-1" });

    await createBot({
      name: "Helper",
      categoryName: "moderation",
      version: "1.0.0",
      filePath: "bots/helper/1.0.0.zip",
    });

    expect(mocks.bot.create).toHaveBeenCalledWith({
      data: {
        name: "Helper",
        version: "1.0.0",
        filePath: "bots/helper/1.0.0.zip",
        category: { connect: { name: "moderation" } },
      },
    });
  });

  it("connects a release to its parent bot by id", async () => {
    mocks.botVersion.create.mockResolvedValue({ id: "version-1" });

    await createBotVersion({
      botId: "bot-1",
      version: "1.1.0",
      filePath: "bots/helper/1.1.0.zip",
    });

    expect(mocks.botVersion.create).toHaveBeenCalledWith({
      data: {
        version: "1.1.0",
        filePath: "bots/helper/1.1.0.zip",
        bot: { connect: { id: "bot-1" } },
      },
    });
  });

  it("forwards the editable bot fields to Prisma", async () => {
    mocks.bot.update.mockResolvedValue({ id: "bot-1", version: "2.0.0" });

    await updateBot({ id: "bot-1" }, { version: "2.0.0" });

    expect(mocks.bot.update).toHaveBeenCalledWith({
      where: { id: "bot-1" },
      data: { version: "2.0.0" },
    });
  });
});

describe("catalog bot reads", () => {
  it("includes the category and every release when finding a bot", async () => {
    mocks.bot.findFirst.mockResolvedValue({ id: "bot-1" });

    await expect(findBot({ name: "Helper" })).resolves.toEqual({ id: "bot-1" });
    expect(mocks.bot.findFirst).toHaveBeenCalledWith({
      where: { name: "Helper" },
      include: { category: true, versions: true },
    });
    expect(mocks.bot.findFirstOrThrow).not.toHaveBeenCalled();
  });

  it("uses findFirstOrThrow when the caller requires a bot", async () => {
    mocks.bot.findFirstOrThrow.mockResolvedValue({ id: "bot-1" });

    await expect(findBot({ id: "bot-1" }, true)).resolves.toEqual({ id: "bot-1" });
    expect(mocks.bot.findFirstOrThrow).toHaveBeenCalledWith({
      where: { id: "bot-1" },
      include: { category: true, versions: true },
    });
    expect(mocks.bot.findFirst).not.toHaveBeenCalled();
  });

  it("returns null when no bot matches", async () => {
    mocks.bot.findFirst.mockResolvedValue(null);

    await expect(findBot({ name: "missing" })).resolves.toBeNull();
  });

  it("includes the grouped bots when finding a category", async () => {
    mocks.botCategory.findFirst.mockResolvedValue({ id: "cat-1" });

    await findBotCategory({ name: "moderation" });

    expect(mocks.botCategory.findFirst).toHaveBeenCalledWith({
      where: { name: "moderation" },
      include: { Bots: true },
    });
  });

  it("throws for a missing category only when requested", async () => {
    mocks.botCategory.findFirstOrThrow.mockRejectedValue(new Error("Category not found"));

    await expect(findBotCategory({ id: "missing" }, true)).rejects.toThrow("Category not found");
    expect(mocks.botCategory.findFirst).not.toHaveBeenCalled();
  });

  it("includes the parent bot and distributions when finding a release", async () => {
    mocks.botVersion.findFirst.mockResolvedValue({ id: "version-1" });

    await findBotVersion({ version: "1.0.0" });

    expect(mocks.botVersion.findFirst).toHaveBeenCalledWith({
      where: { version: "1.0.0" },
      include: { bot: true, distributions: true },
    });
  });

  it("returns null when no release matches", async () => {
    mocks.botVersion.findFirst.mockResolvedValue(null);

    await expect(findBotVersion({ id: "missing" })).resolves.toBeNull();
  });

  it("forwards filters to the list helpers", async () => {
    mocks.botCategory.findMany.mockResolvedValue([]);
    mocks.bot.findMany.mockResolvedValue([]);
    mocks.botVersion.findMany.mockResolvedValue([]);

    await findManyBotCategories({ name: "moderation" });
    await findManyBots({ categoryName: "moderation" });
    await findManyBotVersions({ botId: "bot-1" });

    expect(mocks.botCategory.findMany).toHaveBeenCalledWith({
      where: { name: "moderation" },
    });
    expect(mocks.bot.findMany).toHaveBeenCalledWith({
      where: { categoryName: "moderation" },
    });
    expect(mocks.botVersion.findMany).toHaveBeenCalledWith({ where: { botId: "bot-1" } });
  });
});

describe("catalog bot deletes", () => {
  it("deletes a bot by its unique locator", async () => {
    mocks.bot.delete.mockResolvedValue({ id: "bot-1" });

    await expect(deleteBot({ id: "bot-1" })).resolves.toBeUndefined();
    expect(mocks.bot.delete).toHaveBeenCalledWith({ where: { id: "bot-1" } });
  });

  it("deletes a category by its unique name", async () => {
    mocks.botCategory.delete.mockResolvedValue({ id: "cat-1" });

    await expect(deleteBotCategory({ name: "moderation" })).resolves.toBeUndefined();
    expect(mocks.botCategory.delete).toHaveBeenCalledWith({ where: { name: "moderation" } });
  });

  it("propagates a rejection when a release is still referenced by a distribution", async () => {
    mocks.botVersion.delete.mockRejectedValue(new Error("foreign key constraint"));

    await expect(deleteBotVersion({ id: "version-1" })).rejects.toThrow("foreign key constraint");
  });
});
