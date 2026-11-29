import { Distribution, Prisma } from "../client";
import { prisma } from "../setup";
import { CreateDistribution } from "../types";

/**
 * Creates a distribution row and connects it to a bot, a version and, when a
 * user id is supplied, to the owning user. `expiresAt` is set to 72 hours
 * after creation.
 *
 * @param inputData - Display metadata, archive path and related ids
 * @returns The inserted distribution
 */
async function createDistribution(inputData: CreateDistribution): Promise<Distribution> {
  const { botId, versionId, userId, ...rest } = inputData;

  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);

  return prisma.distribution.create({
    data: {
      ...rest,
      expiresAt,
      bot: { connect: { id: botId } },
      version: { connect: { id: versionId } },
      ...(userId && { user: { connect: { id: userId } } }),
    },
  });
}

/**
 * Finds one distribution by a Prisma filter.
 *
 * @param query - Prisma distribution filter
 * @param getOrThrow - Use `findFirstOrThrow` instead of returning `null`
 * @returns The distribution, or `null` when none matches and `getOrThrow` is false
 * @throws {Prisma.PrismaClientKnownRequestError} When `getOrThrow` is true and no row matches
 */
async function findDistribution(
  query: Prisma.DistributionWhereInput,
  getOrThrow: true,
): Promise<Distribution>;
async function findDistribution(
  query: Prisma.DistributionWhereInput,
  getOrThrow?: false,
): Promise<Distribution | null>;
async function findDistribution(
  query: Prisma.DistributionWhereInput,
  getOrThrow = false,
): Promise<Distribution | null> {
  const props = { where: query };
  if (getOrThrow) return await prisma.distribution.findFirstOrThrow(props);
  return await prisma.distribution.findFirst(props);
}

/**
 * Deletes one distribution by a unique locator.
 *
 * @param query - Unique locator of the distribution to delete
 * @returns Nothing
 */
async function deleteDistribution(query: Prisma.DistributionWhereUniqueInput): Promise<void> {
  await prisma.distribution.delete({ where: query });
}

export { createDistribution, findDistribution, deleteDistribution };
