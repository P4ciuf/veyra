import { Account, Prisma, VerificationToken } from "../client";

/**
 * Non-secret user fields joined to an auth-owned row.
 *
 * `passwordHash` is deliberately absent: the select is shared by the
 * authorization-request repository whenever it joins the owning user.
 */
const safeUserSelect = {
  id: true,
  discordId: true,
  username: true,
  avatarUrl: true,
  email: true,
  authorizedDeveloper: true,
  role: true,
} satisfies Prisma.UserSelect;

/** User projection returned alongside authorization requests. */
type SafeUserIdentity = Prisma.UserGetPayload<{ select: typeof safeUserSelect }>;

/**
 * Non-secret `Account` fields.
 *
 * OAuth tokens and session state are excluded: they are credentials and are
 * never returned by a repository helper. Full rows remain available through the
 * re-exported Prisma client.
 */
const safeAccountSelect = {
  userId: true,
  type: true,
  provider: true,
  providerAccountId: true,
  expires_at: true,
  token_type: true,
  scope: true,
} satisfies Prisma.AccountSelect;

/** Account row safe to pass to application code. */
type SafeAccount = Prisma.AccountGetPayload<{ select: typeof safeAccountSelect }>;

/** Non-secret `Session` fields; the session token itself is a credential. */
const safeSessionSelect = {
  userId: true,
  expires: true,
} satisfies Prisma.SessionSelect;

/** Session row safe to pass to application code. */
type SafeSession = Prisma.SessionGetPayload<{ select: typeof safeSessionSelect }>;

/** Non-secret `VerificationToken` fields; the token itself is a credential. */
const safeVerificationTokenSelect = {
  identifier: true,
  expires: true,
} satisfies Prisma.VerificationTokenSelect;

/** Verification-token row safe to pass to application code. */
type SafeVerificationToken = Prisma.VerificationTokenGetPayload<{
  select: typeof safeVerificationTokenSelect;
}>;

/**
 * Fields accepted when creating an OAuth identity.
 *
 * Token fields are optional because providers do not always return all of them;
 * `userId` is the owner's primary key and is translated into a relation connect.
 */
type CreateAccount = Pick<
  Prisma.AccountCreateInput,
  | "type"
  | "provider"
  | "providerAccountId"
  | "refresh_token"
  | "access_token"
  | "expires_at"
  | "token_type"
  | "scope"
  | "id_token"
  | "session_state"
> & { userId: string };

/**
 * Editable fields of an OAuth identity.
 *
 * The composite key (`provider`, `providerAccountId`) is an identity, not an
 * editable attribute, so it is excluded from updates.
 */
type UpdateAccount = Pick<
  Prisma.AccountUpdateInput,
  | "type"
  | "refresh_token"
  | "access_token"
  | "expires_at"
  | "token_type"
  | "scope"
  | "id_token"
  | "session_state"
>;

/** Composite unique locator of an OAuth identity. */
type AccountKey = Pick<Account, "provider" | "providerAccountId">;

/** Prisma filter accepted by the account finders. */
type AccountFilter = Prisma.AccountWhereInput;

/** Fields accepted when creating a database-backed session. */
type CreateSession = Pick<Prisma.SessionCreateInput, "sessionToken" | "expires"> & {
  userId: string;
};

/** Editable fields of a session; the token is its identity and cannot change. */
type UpdateSession = Pick<Prisma.SessionUpdateInput, "expires">;

/** Prisma filter accepted by the session finders. */
type SessionFilter = Prisma.SessionWhereInput;

/** Fields accepted when creating a single-use verification token. */
type CreateVerificationToken = Pick<
  Prisma.VerificationTokenCreateInput,
  "identifier" | "token" | "expires"
>;

/** Composite unique locator of a verification token. */
type VerificationTokenKey = Pick<VerificationToken, "identifier" | "token">;

/** Prisma filter accepted by the verification-token finders. */
type VerificationTokenFilter = Prisma.VerificationTokenWhereInput;

export { safeUserSelect, safeAccountSelect, safeSessionSelect, safeVerificationTokenSelect };
export type {
  SafeUserIdentity,
  SafeAccount,
  SafeSession,
  SafeVerificationToken,
  CreateAccount,
  UpdateAccount,
  AccountKey,
  AccountFilter,
  CreateSession,
  UpdateSession,
  SessionFilter,
  CreateVerificationToken,
  VerificationTokenKey,
  VerificationTokenFilter,
};
