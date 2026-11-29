import { Prisma, Warn } from "../client";
import { CreateWarn } from "../types";
import { prisma } from "../setup";

/**
 * Creates a moderation warning.
 *
 * @param data - Issuer Discord id, warned user's Discord id and reason
 * @returns The inserted warning
 */
async function createWarn(data: CreateWarn): Promise<Warn> {
  return await prisma.warn.create({ data });
}

/**
 * Finds one warning by a Prisma filter.
 *
 * @param query - Prisma warning filter
 * @param getOrThrow - Use `findFirstOrThrow` instead of returning `null`
 * @returns The warning, or `null` when none matches and `getOrThrow` is false
 * @throws {Prisma.PrismaClientKnownRequestError} When `getOrThrow` is true and no row matches
 */
async function findWarn(query: Prisma.WarnWhereInput, getOrThrow: true): Promise<Warn>;
async function findWarn(query: Prisma.WarnWhereInput, getOrThrow?: false): Promise<Warn | null>;
async function findWarn(query: Prisma.WarnWhereInput, getOrThrow = false): Promise<Warn | null> {
  if (getOrThrow) {
    return prisma.warn.findFirstOrThrow({ where: query });
  }
  return prisma.warn.findFirst({ where: query });
}

/**
 * Deletes one warning by its integer primary key.
 *
 * @param id - Primary key of the warning to delete
 * @returns Nothing
 */
async function deleteWarn(id: number): Promise<void> {
  await prisma.warn.delete({ where: { id } });
}

export { createWarn, findWarn, deleteWarn };
