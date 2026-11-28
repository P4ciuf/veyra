import { Bot, BotCategory, BotVersion, Prisma } from "..";
import { prisma } from "../setup";
import {
  BotCategoryFilter,
  BotFilter,
  BotVersionFilter,
  CreateBot,
  CreateBotCategory,
  CreateBotVersion,
  FullBot,
  FullBotCategory,
  FullBotVersion,
  UpdateBot,
} from "../types";

// Delegates are read inside each function: reading one resolves the lazy client,
// so a module-level alias would initialize the database at barrel import time.

/**
 * Creates a new catalog category.
 *
 * @param data - Unique category name
 * @returns The inserted category
 * @throws {Prisma.PrismaClientKnownRequestError} When the name is already taken
 */
async function createBotCategory(data: CreateBotCategory): Promise<BotCategory> {
  return await prisma.botCategory.create({ data });
}

/**
 * Creates a catalog bot and connects it to an existing category by name.
 *
 * The `version` and `filePath` picks come from the generated client in use;
 * the current schema keeps release data on `BotVersion`. Use
 * {@link createBotVersion} to add independently addressable releases.
 *
 * @param data - Bot attributes plus the unique name of its category
 * @returns The inserted bot
 * @throws {Prisma.PrismaClientKnownRequestError} When the category does not exist
 */
async function createBot(data: CreateBot): Promise<Bot> {
  const { categoryName, ...rest } = data;
  return await prisma.bot.create({
    data: { ...rest, category: { connect: { name: categoryName } } },
  });
}

/**
 * Creates an immutable release for an existing bot.
 *
 * @param data - Release attributes plus the parent bot's primary key
 * @returns The inserted release
 * @throws {Prisma.PrismaClientKnownRequestError} When the bot is missing or the version already exists for it
 */
async function createBotVersion(data: CreateBotVersion): Promise<BotVersion> {
  const { botId, ...rest } = data;
  return await prisma.botVersion.create({
    data: { ...rest, bot: { connect: { id: botId } } },
  });
}

/**
 * Finds a category together with the bots it groups.
 *
 * @param query - Prisma category filter
 * @param getOrThrow - Throw when no category matches instead of returning `null`
 * @returns The matching category with its bots, or `null` when none matches
 * @throws {Prisma.PrismaClientKnownRequestError} When `getOrThrow` is set and no row matches
 */
async function findBotCategory(
  query: BotCategoryFilter,
  getOrThrow: true,
): Promise<FullBotCategory>;
async function findBotCategory(
  query: BotCategoryFilter,
  getOrThrow?: false,
): Promise<FullBotCategory | null>;
async function findBotCategory(
  query: BotCategoryFilter,
  getOrThrow = false,
): Promise<FullBotCategory | null> {
  const props = { where: query, include: { Bots: true } };
  if (getOrThrow) return await prisma.botCategory.findFirstOrThrow(props);
  return await prisma.botCategory.findFirst(props);
}

/**
 * Finds a bot together with its category and all of its releases.
 *
 * @param query - Prisma bot filter
 * @param getOrThrow - Throw when no bot matches instead of returning `null`
 * @returns The matching bot with its relations, or `null` when none matches
 * @throws {Prisma.PrismaClientKnownRequestError} When `getOrThrow` is set and no row matches
 */
async function findBot(query: BotFilter, getOrThrow: true): Promise<FullBot>;
async function findBot(query: BotFilter, getOrThrow?: false): Promise<FullBot | null>;
async function findBot(query: BotFilter, getOrThrow = false): Promise<FullBot | null> {
  const props = { where: query, include: { category: true, versions: true } };
  if (getOrThrow) return await prisma.bot.findFirstOrThrow(props);
  return await prisma.bot.findFirst(props);
}

/**
 * Finds a release together with its parent bot and generated packages.
 *
 * @param query - Prisma bot-version filter
 * @param getOrThrow - Throw when no release matches instead of returning `null`
 * @returns The matching release with its relations, or `null` when none matches
 * @throws {Prisma.PrismaClientKnownRequestError} When `getOrThrow` is set and no row matches
 */
async function findBotVersion(query: BotVersionFilter, getOrThrow: true): Promise<FullBotVersion>;
async function findBotVersion(
  query: BotVersionFilter,
  getOrThrow?: false,
): Promise<FullBotVersion | null>;
async function findBotVersion(
  query: BotVersionFilter,
  getOrThrow = false,
): Promise<FullBotVersion | null> {
  const props = { where: query, include: { bot: true, distributions: true } };
  if (getOrThrow) return await prisma.botVersion.findFirstOrThrow(props);
  return await prisma.botVersion.findFirst(props);
}

/**
 * Lists categories matching a filter, without their bots.
 *
 * @param query - Prisma category filter
 * @returns Every matching category
 */
async function findManyBotCategories(query: BotCategoryFilter): Promise<Array<BotCategory>> {
  return await prisma.botCategory.findMany({ where: query });
}

/**
 * Lists bots matching a filter, without their relations.
 *
 * @param query - Prisma bot filter
 * @returns Every matching bot
 */
async function findManyBots(query: BotFilter): Promise<Array<Bot>> {
  return await prisma.bot.findMany({ where: query });
}

/**
 * Lists releases matching a filter, without their relations.
 *
 * @param query - Prisma bot-version filter
 * @returns Every matching release
 */
async function findManyBotVersions(query: BotVersionFilter): Promise<Array<BotVersion>> {
  return await prisma.botVersion.findMany({ where: query });
}

/**
 * Updates the editable fields of a bot.
 *
 * A release is immutable, so no matching update helper is provided for
 * `BotVersion`: a correction must be published as a new version instead.
 *
 * @param query - Unique locator of the bot to update
 * @param data - Fields to change
 * @returns The updated bot
 */
async function updateBot(query: Prisma.BotWhereUniqueInput, data: UpdateBot): Promise<Bot> {
  return await prisma.bot.update({ where: query, data });
}

/**
 * Deletes a category; Prisma rejects the delete while bots still reference it.
 *
 * @param query - Unique locator of the category to delete
 * @returns Nothing
 * @throws {Prisma.PrismaClientKnownRequestError} When bots still reference the category
 */
async function deleteBotCategory(query: Prisma.BotCategoryWhereUniqueInput): Promise<void> {
  await prisma.botCategory.delete({ where: query });
}

/**
 * Deletes a bot and, through the schema's cascades, its releases and the
 * distributions generated from them.
 *
 * @param query - Unique locator of the bot to delete
 * @returns Nothing
 */
async function deleteBot(query: Prisma.BotWhereUniqueInput): Promise<void> {
  await prisma.bot.delete({ where: query });
}

/**
 * Deletes a release; Prisma rejects the delete while distributions use it.
 *
 * @param query - Unique locator of the release to delete
 * @returns Nothing
 * @throws {Prisma.PrismaClientKnownRequestError} When distributions still reference the release
 */
async function deleteBotVersion(query: Prisma.BotVersionWhereUniqueInput): Promise<void> {
  await prisma.botVersion.delete({ where: query });
}

export {
  createBotCategory,
  createBot,
  createBotVersion,
  findBotCategory,
  findBot,
  findBotVersion,
  findManyBotCategories,
  findManyBots,
  findManyBotVersions,
  updateBot,
  deleteBotCategory,
  deleteBot,
  deleteBotVersion,
};
