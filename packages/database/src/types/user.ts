import { Prisma, User } from "../client";

/** Full `User` shape without the `passwordHash` credential. */
type SafeUser = Omit<User, "passwordHash">;

/** Select argument accepted by the user finders; `undefined` means no projection. */
type UserSelectOrUndefined = Prisma.UserSelect | undefined;

/**
 * Result of `findUnsafeUser`: the full `User` when no select is supplied,
 * otherwise the Prisma payload for that select.
 *
 * @template S - Optional Prisma select, defaulting to no projection
 */
type UnsafeResult<S extends UserSelectOrUndefined> = S extends Prisma.UserSelect
  ? Prisma.UserGetPayload<{ select: S }>
  : User;

/**
 * Result of `findUser`: like {@link UnsafeResult} but always omits
 * `passwordHash`, even when the select explicitly asks for it.
 *
 * @template S - Optional Prisma select, defaulting to no projection
 */
type SafeResult<S extends UserSelectOrUndefined> = S extends Prisma.UserSelect
  ? Omit<Prisma.UserGetPayload<{ select: S }>, "passwordHash">
  : SafeUser;

/**
 * Input for `createUser`: platform user fields plus the plaintext password,
 * which is hashed with Argon2id before the row is written.
 */
type UserCreate = { password: string } & Pick<
  User,
  "username" | "email" | "avatarHash" | "avatarUrl" | "discordId"
>;

/**
 * Editable user fields plus `actualPassword`/`newPassword`. All fields are
 * required in the type; `updateUser` narrows the parameter to
 * `Partial<UserUpdate>` and then checks that both password fields are present
 * together.
 */
type UserUpdate = { actualPassword: string; newPassword: string } & Pick<
  User,
  | "username"
  | "discordId"
  | "avatarHash"
  | "avatarUrl"
  | "email"
  | "emailVerified"
  | "authorizedDeveloper"
  | "role"
>;

export type { SafeUser, UserSelectOrUndefined, UnsafeResult, SafeResult, UserCreate, UserUpdate };
