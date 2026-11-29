import { Prisma } from "../client";
import { safeUserSelect } from "./auth";

/**
 * Non-secret authorization-request fields plus a safe projection of the user
 * who submitted the request. The user's password hash is never selected.
 */
const authorizationRequestSelect = {
  id: true,
  discordUserId: true,
  githubAccount: true,
  portfolioLink: true,
  status: true,
  managedByDiscordUserId: true,
  rejectReason: true,
  createdAt: true,
  updatedAt: true,
  user: { select: safeUserSelect },
} satisfies Prisma.AuthorizationRequestSelect;

/** Authorization request with its owner, safe to pass to application code. */
type FullAuthorizationRequest = Prisma.AuthorizationRequestGetPayload<{
  select: typeof authorizationRequestSelect;
}>;

/**
 * Fields accepted when a developer submits a request.
 *
 * `status` is optional because the schema defaults it to `PENDING`;
 * `discordUserId` is the unique key of the owning user and is translated into
 * a relation connect instead of being written as a raw foreign key.
 */
type CreateAuthorizationRequest = Pick<
  Prisma.AuthorizationRequestCreateInput,
  "githubAccount" | "portfolioLink" | "status" | "managedByDiscordUserId" | "rejectReason"
> & { discordUserId: string };

/** Editable fields used by staff while reviewing a request. */
type UpdateAuthorizationRequest = Pick<
  Prisma.AuthorizationRequestUpdateInput,
  "githubAccount" | "portfolioLink" | "status" | "managedByDiscordUserId" | "rejectReason"
>;

/** Prisma filter accepted by the authorization-request finders. */
type AuthorizationRequestFilter = Prisma.AuthorizationRequestWhereInput;

export { authorizationRequestSelect };
export type {
  FullAuthorizationRequest,
  CreateAuthorizationRequest,
  UpdateAuthorizationRequest,
  AuthorizationRequestFilter,
};
