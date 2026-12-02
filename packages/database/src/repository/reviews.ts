import { Prisma } from "../client";
import { CreateReview, FullReview } from "../types";
import { prisma } from "../setup";

/**
 * Creates a review and returns it with the full owner row attached.
 *
 * The `include: { user: true }` projection exposes the user's `passwordHash`;
 * callers must not forward that field to clients.
 *
 * @param data - Reviewer Discord id, star count and text
 * @returns The review with its user
 */
async function createReview(data: CreateReview): Promise<FullReview> {
  return await prisma.reviews.create({ data, include: { user: true } });
}

/**
 * Finds one review with its user.
 *
 * @param query - Prisma review filter
 * @param getOrThrow - Use `findFirstOrThrow` instead of returning `null`
 * @returns The review with its user, or `null` when none matches
 * @throws When `getOrThrow` is true and Prisma finds no matching review
 */
async function findReview(query: Prisma.ReviewsWhereInput, getOrThrow: true): Promise<FullReview>;
async function findReview(
  query: Prisma.ReviewsWhereInput,
  getOrThrow?: false,
): Promise<FullReview | null>;
async function findReview(
  query: Prisma.ReviewsWhereInput,
  getOrThrow = false,
): Promise<FullReview | null> {
  const props = { where: query, include: { user: true } };
  if (getOrThrow) return await prisma.reviews.findFirstOrThrow(props);
  return await prisma.reviews.findFirst(props);
}

/**
 * Lists every review with its user; the helper takes no filter.
 *
 * @returns All reviews with their users
 */
async function findReviews(): Promise<Array<FullReview>> {
  return await prisma.reviews.findMany({ include: { user: true } });
}

/**
 * Deletes one review by a unique locator.
 *
 * @param query - Unique locator of the review to delete
 * @returns Nothing
 */
async function deleteReview(query: Prisma.ReviewsWhereUniqueInput): Promise<void> {
  await prisma.reviews.delete({ where: query });
}

export { createReview, findReview, findReviews, deleteReview };
