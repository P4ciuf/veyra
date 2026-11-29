import { Prisma, Reviews } from "../client";

/** Input for `createReview`: the reviewer's Discord id, star count and text. */
type CreateReview = Pick<Reviews, "discordUserId" | "stars" | "content">;

/** A review with its full `User` row included, including `passwordHash`. */
type FullReview = Prisma.ReviewsGetPayload<{ include: { user: true } }>;

export type { CreateReview, FullReview };
