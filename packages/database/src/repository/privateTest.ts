import { Prisma, PrivateTestCategory, PrivateTestChannel } from "../client";
import { prisma } from "../setup";
import {
  CreatePrivateTestCategory,
  CreatePrivateTestChannel,
  FullPrivateTestCategory,
} from "../types";

// Delegates are read inside each function: reading one resolves the lazy client,
// so a module-level alias would initialize the database at barrel import time.

/**
 * Creates a Discord category that groups private test channels.
 *
 * @param data - Discord category id and owner Discord id
 * @returns The inserted category
 */
async function createPrivateTestCategory(
  data: CreatePrivateTestCategory,
): Promise<PrivateTestCategory> {
  return await prisma.privateTestCategory.create({ data });
}

/**
 * Creates a private test channel and connects it to its category by Discord id.
 *
 * @param data - Channel Discord id and the unique Discord id of its category
 * @returns The inserted channel
 * @throws {Prisma.PrismaClientKnownRequestError} When the category does not exist
 */
async function createPrivateTestChannel(
  data: CreatePrivateTestChannel,
): Promise<PrivateTestChannel> {
  const { discordId, categoryDiscordId } = data;
  return await prisma.privateTestChannel.create({
    data: { discordId, category: { connect: { discordId: categoryDiscordId } } },
  });
}

/**
 * Finds a private test category together with its channels.
 *
 * @param query - Prisma category filter
 * @param getOrThrow - Throw when no category matches instead of returning `null`
 * @returns The matching category with its channels, or `null` when none matches
 * @throws {Prisma.PrismaClientKnownRequestError} When `getOrThrow` is set and no row matches
 */
async function findPrivateTestCategory(
  query: Prisma.PrivateTestCategoryWhereInput,
  getOrThrow: true,
): Promise<FullPrivateTestCategory>;
async function findPrivateTestCategory(
  query: Prisma.PrivateTestCategoryWhereInput,
  getOrThrow?: false,
): Promise<FullPrivateTestCategory | null>;
async function findPrivateTestCategory(
  query: Prisma.PrivateTestCategoryWhereInput,
  getOrThrow = false,
): Promise<FullPrivateTestCategory | null> {
  const props = { where: query, include: { channels: true } };
  if (getOrThrow) return await prisma.privateTestCategory.findFirstOrThrow(props);
  return await prisma.privateTestCategory.findFirst(props);
}

/**
 * Finds a private test channel.
 *
 * @param query - Prisma channel filter
 * @param getOrThrow - Throw when no channel matches instead of returning `null`
 * @returns The matching channel, or `null` when none matches
 * @throws {Prisma.PrismaClientKnownRequestError} When `getOrThrow` is set and no row matches
 */
async function findPrivateTestChannel(
  query: Prisma.PrivateTestChannelWhereInput,
  getOrThrow: true,
): Promise<PrivateTestChannel>;
async function findPrivateTestChannel(
  query: Prisma.PrivateTestChannelWhereInput,
  getOrThrow?: false,
): Promise<PrivateTestChannel | null>;
async function findPrivateTestChannel(
  query: Prisma.PrivateTestChannelWhereInput,
  getOrThrow = false,
): Promise<PrivateTestChannel | null> {
  const props = { where: query };
  if (getOrThrow) return await prisma.privateTestChannel.findFirstOrThrow(props);
  return await prisma.privateTestChannel.findFirst(props);
}

/**
 * Lists private test channels matching a filter.
 *
 * @param query - Prisma channel filter
 * @returns Every matching channel
 */
async function findManyPrivateTestChannel(
  query: Prisma.PrivateTestChannelWhereInput,
): Promise<Array<PrivateTestChannel>> {
  return await prisma.privateTestChannel.findMany({ where: query });
}

/**
 * Deletes a private test category and, through the cascade, its channels.
 *
 * @param query - Unique locator of the category to delete
 * @returns Nothing
 */
async function deletePrivateTestCategory(
  query: Prisma.PrivateTestCategoryWhereUniqueInput,
): Promise<void> {
  await prisma.privateTestCategory.delete({ where: query });
}

/**
 * Deletes a private test channel.
 *
 * @param query - Unique locator of the channel to delete
 * @returns Nothing
 */
async function deletePrivateTestChannel(
  query: Prisma.PrivateTestChannelWhereUniqueInput,
): Promise<void> {
  await prisma.privateTestChannel.delete({ where: query });
}

export {
  createPrivateTestCategory,
  createPrivateTestChannel,
  findPrivateTestCategory,
  findPrivateTestChannel,
  findManyPrivateTestChannel,
  deletePrivateTestCategory,
  deletePrivateTestChannel,
};
