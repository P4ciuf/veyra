import { Prisma } from "../client";
import { createHash, verifyHash } from "../hash";
import { prisma } from "../setup";
import {
  SafeResult,
  SafeUser,
  UnsafeResult,
  UserCreate,
  UserSelectOrUndefined,
  UserUpdate,
} from "../types";

/**
 * Creates a user, hashing the plaintext password with Argon2id before insert.
 *
 * @param data - User fields plus the plaintext `password`
 * @returns The inserted row, declared as {@link SafeUser}; the helper itself applies no projection
 */
async function createUser(data: UserCreate): Promise<SafeUser> {
  const { password, ...rest } = data;

  const passwordHash = await createHash(password);

  return await prisma.user.create({ data: { ...rest, passwordHash } });
}

/**
 * Finds a user with the raw Prisma projection: no select returns the full
 * `User`, including `passwordHash`.
 *
 * @param query - Prisma user filter
 * @param options - Optional select and `getOrThrow` flag
 * @returns The selected fields or full user, or `null` when none matches
 * @throws {Error} "User not found" when `getOrThrow` is true and no row matches
 */
async function findUnsafeUser<S extends UserSelectOrUndefined = undefined>(
  query: Prisma.UserWhereInput,
  options: { select?: S; getOrThrow: true },
): Promise<UnsafeResult<S>>;
async function findUnsafeUser<S extends UserSelectOrUndefined = undefined>(
  query: Prisma.UserWhereInput,
  options?: { select?: S; getOrThrow?: false },
): Promise<UnsafeResult<S> | null>;
async function findUnsafeUser(
  query: Prisma.UserWhereInput,
  options?: { select?: Prisma.UserSelect; getOrThrow?: boolean },
): Promise<unknown> {
  const user = await prisma.user.findFirst({
    where: query,
    select: options?.select,
  });

  if (!user && options?.getOrThrow) {
    throw new Error("User not found");
  }

  return user;
}

/**
 * Finds a user with `passwordHash` removed from the result, even when the
 * select asks for it.
 *
 * @param query - Prisma user filter
 * @param options - Optional select and `getOrThrow` flag
 * @returns The safe user projection, or `null` when none matches
 * @throws {Error} "User not found" when `getOrThrow` is true and no user matches
 */
async function findUser<S extends UserSelectOrUndefined = undefined>(
  query: Prisma.UserWhereInput,
  options: { select?: S; getOrThrow: true },
): Promise<SafeResult<S>>;
async function findUser<S extends UserSelectOrUndefined = undefined>(
  query: Prisma.UserWhereInput,
  options?: { select?: S; getOrThrow?: false },
): Promise<SafeResult<S> | null>;
async function findUser(
  query: Prisma.UserWhereInput,
  options?: { select?: Prisma.UserSelect; getOrThrow?: boolean },
): Promise<unknown> {
  const user = (await findUnsafeUser(query, {
    select: options?.select,
    getOrThrow: options?.getOrThrow as false | undefined,
    // The cast selects the non-throwing overload at type level only: at runtime
    // the flag is forwarded, so findUnsafeUser performs the throw when requested.
  })) as Record<string, unknown> | null;

  if (!user) return null; // findUnsafeUser has already thrown when getOrThrow is true

  const { passwordHash: _, ...safeUser } = user;

  return safeUser;
}

/**
 * Updates a user and optionally rotates the password and resets email
 * verification. Both password fields must be supplied together, the current
 * password must verify and the new one must differ from it.
 *
 * @param userId - Primary key of the user to update
 * @param data - Partial user patch, possibly including the two password fields
 * @returns The updated user without `passwordHash`
 * @throws {Error} When only one password field is supplied, when the current
 * password is wrong, or when the new password equals the current one
 */
async function updateUser(userId: string, data: Partial<UserUpdate>): Promise<SafeUser> {
  const user = await findUnsafeUser({ id: userId }, { getOrThrow: true });

  const { actualPassword, newPassword, email, ...rest } = data;

  let updateData: Prisma.UserUpdateInput = { ...rest };

  if (actualPassword || newPassword) {
    if (!(actualPassword && newPassword)) {
      throw new Error(
        'To change the "password" field you need to pass both the actualPassword and newPassword data',
      );
    }

    // Better Auth users keep their credential hash on BetterAuthAccount.password,
    // so a user row without a legacy hash has no local password to verify.
    if (!user.passwordHash) {
      throw new Error("actualPassword is incorrect");
    }

    const passwordHash = await verifyHash(actualPassword, user.passwordHash);

    if (!passwordHash) throw new Error("actualPassword is incorrect");

    if (actualPassword === newPassword) {
      throw new Error("the new password cannot be the same as the current one");
    }

    const newPasswordHash = await createHash(newPassword);

    updateData = { ...updateData, passwordHash: newPasswordHash };
  }

  if (email) {
    updateData = { ...updateData, email: email, emailVerified: null };
  }

  const updatedUser = await prisma.user.update({ where: { id: user.id }, data: updateData });

  const { passwordHash: _, ...restReturn } = updatedUser;
  return restReturn;
}

export { createUser, findUser, updateUser };
