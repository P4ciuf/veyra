/**
 * Tests for `packages/database/src/repository/reviews.ts`.
 *
 * Prisma delegates are mocked at the lazy-singleton boundary. The assertions pin
 * that every review read joins the owning user while writes and deletes use the
 * exact filter or unique locator supplied by the caller.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

/** Delegate spies shared by the `vi.mock` factory and the assertions. */
const mocks = vi.hoisted(() => ({
  reviews: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findFirstOrThrow: vi.fn(),
    findMany: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("../../packages/database/src/setup.js", () => ({
  prisma: { reviews: mocks.reviews },
}));

import {
  createReview,
  deleteReview,
  findReview,
  findReviews,
} from "../../packages/database/src/repository/reviews.js";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("review writes", () => {
  it("creates a review and includes its author", async () => {
    mocks.reviews.create.mockResolvedValue({ id: "review-1" });
    const data = { discordUserId: "user-1", stars: 5, content: "great bot" };

    await expect(createReview(data)).resolves.toEqual({ id: "review-1" });
    expect(mocks.reviews.create).toHaveBeenCalledWith({ data, include: { user: true } });
  });

  it("deletes by the unique locator", async () => {
    mocks.reviews.delete.mockResolvedValue({ id: "review-1" });

    await expect(deleteReview({ id: "review-1" })).resolves.toBeUndefined();
    expect(mocks.reviews.delete).toHaveBeenCalledWith({ where: { id: "review-1" } });
  });
});

describe("review reads", () => {
  it("includes the author when finding one review", async () => {
    mocks.reviews.findFirst.mockResolvedValue({ id: "review-1" });

    await expect(findReview({ id: "review-1" })).resolves.toEqual({ id: "review-1" });
    expect(mocks.reviews.findFirst).toHaveBeenCalledWith({
      where: { id: "review-1" },
      include: { user: true },
    });
    expect(mocks.reviews.findFirstOrThrow).not.toHaveBeenCalled();
  });

  it("returns null when no review matches", async () => {
    mocks.reviews.findFirst.mockResolvedValue(null);

    await expect(findReview({ discordUserId: "missing" })).resolves.toBeNull();
  });

  it("uses findFirstOrThrow when the caller requires a review", async () => {
    mocks.reviews.findFirstOrThrow.mockRejectedValue(new Error("Review not found"));

    await expect(findReview({ id: "missing" }, true)).rejects.toThrow("Review not found");
    expect(mocks.reviews.findFirst).not.toHaveBeenCalled();
  });

  it("includes every review's author in list reads", async () => {
    mocks.reviews.findMany.mockResolvedValue([]);

    await expect(findReviews()).resolves.toEqual([]);
    expect(mocks.reviews.findMany).toHaveBeenCalledWith({ include: { user: true } });
  });
});
