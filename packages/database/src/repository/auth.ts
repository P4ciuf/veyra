import { prisma } from "../setup";
import {
  AccountFilter,
  AccountKey,
  CreateAccount,
  CreateSession,
  CreateVerificationToken,
  SafeAccount,
  SafeSession,
  SafeVerificationToken,
  SessionFilter,
  UpdateAccount,
  UpdateSession,
  VerificationTokenFilter,
  VerificationTokenKey,
  safeAccountSelect,
  safeSessionSelect,
  safeVerificationTokenSelect,
} from "../types";

// Delegates are read inside each function: reading one resolves the lazy client,
// so a module-level alias would initialize the database at barrel import time.
// Every read/write uses a safe select so OAuth tokens and session tokens never
// leave this layer; full rows are only read by Prisma consumers, not by helpers.

/**
 * Creates an OAuth identity and connects it to its owning user.
 *
 * @param data - Provider identity, optional token payload and the user's id
 * @returns The account without credentials
 * @throws {Prisma.PrismaClientKnownRequestError} When the user is missing or the provider identity already exists
 */
async function createAccount(data: CreateAccount): Promise<SafeAccount> {
  const { userId, ...rest } = data;
  return await prisma.account.create({
    data: { ...rest, user: { connect: { id: userId } } },
    select: safeAccountSelect,
  });
}

/**
 * Finds an OAuth identity without exposing its tokens.
 *
 * @param query - Prisma account filter
 * @param getOrThrow - Throw when no account matches instead of returning `null`
 * @returns The matching account without credentials, or `null` when none matches
 * @throws {Prisma.PrismaClientKnownRequestError} When `getOrThrow` is set and no row matches
 */
async function findAccount(query: AccountFilter, getOrThrow: true): Promise<SafeAccount>;
async function findAccount(query: AccountFilter, getOrThrow?: false): Promise<SafeAccount | null>;
async function findAccount(query: AccountFilter, getOrThrow = false): Promise<SafeAccount | null> {
  const props = { where: query, select: safeAccountSelect };
  if (getOrThrow) return await prisma.account.findFirstOrThrow(props);
  return await prisma.account.findFirst(props);
}

/**
 * Lists OAuth identities matching a filter, without their credentials.
 *
 * @param query - Prisma account filter
 * @returns Every matching account without credentials
 */
async function findManyAccounts(query: AccountFilter): Promise<Array<SafeAccount>> {
  return await prisma.account.findMany({ where: query, select: safeAccountSelect });
}

/**
 * Updates editable account fields, addressed by the provider composite key.
 *
 * @param key - Provider name and provider account id
 * @param data - Fields to change; the identity is immutable
 * @returns The account without credentials
 */
async function updateAccount(key: AccountKey, data: UpdateAccount): Promise<SafeAccount> {
  return await prisma.account.update({
    where: { provider_providerAccountId: key },
    data,
    select: safeAccountSelect,
  });
}

/**
 * Deletes an OAuth identity, addressed by the provider composite key.
 *
 * @param key - Provider name and provider account id
 * @returns Nothing
 */
async function deleteAccount(key: AccountKey): Promise<void> {
  await prisma.account.delete({ where: { provider_providerAccountId: key } });
}

/**
 * Creates a database-backed session and connects it to its user.
 *
 * @param data - Session token, expiry and the user's id
 * @returns The session without its token
 * @throws {Prisma.PrismaClientKnownRequestError} When the user is missing or the token already exists
 */
async function createSession(data: CreateSession): Promise<SafeSession> {
  const { userId, ...rest } = data;
  return await prisma.session.create({
    data: { ...rest, user: { connect: { id: userId } } },
    select: safeSessionSelect,
  });
}

/**
 * Finds a database-backed session without exposing its token.
 *
 * @param query - Prisma session filter
 * @param getOrThrow - Throw when no session matches instead of returning `null`
 * @returns The matching session without its token, or `null` when none matches
 * @throws {Prisma.PrismaClientKnownRequestError} When `getOrThrow` is set and no row matches
 */
async function findSession(query: SessionFilter, getOrThrow: true): Promise<SafeSession>;
async function findSession(query: SessionFilter, getOrThrow?: false): Promise<SafeSession | null>;
async function findSession(query: SessionFilter, getOrThrow = false): Promise<SafeSession | null> {
  const props = { where: query, select: safeSessionSelect };
  if (getOrThrow) return await prisma.session.findFirstOrThrow(props);
  return await prisma.session.findFirst(props);
}

/**
 * Lists sessions matching a filter, without their tokens.
 *
 * @param query - Prisma session filter
 * @returns Every matching session without tokens
 */
async function findManySessions(query: SessionFilter): Promise<Array<SafeSession>> {
  return await prisma.session.findMany({ where: query, select: safeSessionSelect });
}

/**
 * Extends or shortens a session's expiry without changing its token.
 *
 * @param sessionToken - Unique token identifying the session
 * @param data - New expiry
 * @returns The session without its token
 */
async function updateSession(sessionToken: string, data: UpdateSession): Promise<SafeSession> {
  return await prisma.session.update({
    where: { sessionToken },
    data,
    select: safeSessionSelect,
  });
}

/**
 * Deletes a session by its unique token.
 *
 * @param sessionToken - Unique token identifying the session
 * @returns Nothing
 */
async function deleteSession(sessionToken: string): Promise<void> {
  await prisma.session.delete({ where: { sessionToken } });
}

/**
 * Creates a single-use verification token.
 *
 * @param data - Identifier, token and expiry
 * @returns The token row without the token value
 * @throws {Prisma.PrismaClientKnownRequestError} When the token value is already in use
 */
async function createVerificationToken(
  data: CreateVerificationToken,
): Promise<SafeVerificationToken> {
  return await prisma.verificationToken.create({
    data,
    select: safeVerificationTokenSelect,
  });
}

/**
 * Finds a verification token without exposing its value.
 *
 * @param query - Prisma verification-token filter
 * @param getOrThrow - Throw when no row matches instead of returning `null`
 * @returns The matching row without its token, or `null` when none matches
 * @throws {Prisma.PrismaClientKnownRequestError} When `getOrThrow` is set and no row matches
 */
async function findVerificationToken(
  query: VerificationTokenFilter,
  getOrThrow: true,
): Promise<SafeVerificationToken>;
async function findVerificationToken(
  query: VerificationTokenFilter,
  getOrThrow?: false,
): Promise<SafeVerificationToken | null>;
async function findVerificationToken(
  query: VerificationTokenFilter,
  getOrThrow = false,
): Promise<SafeVerificationToken | null> {
  const props = { where: query, select: safeVerificationTokenSelect };
  if (getOrThrow) return await prisma.verificationToken.findFirstOrThrow(props);
  return await prisma.verificationToken.findFirst(props);
}

/**
 * Lists verification tokens matching a filter, without their values.
 *
 * @param query - Prisma verification-token filter
 * @returns Every matching row without tokens
 */
async function findManyVerificationTokens(
  query: VerificationTokenFilter,
): Promise<Array<SafeVerificationToken>> {
  return await prisma.verificationToken.findMany({
    where: query,
    select: safeVerificationTokenSelect,
  });
}

/**
 * Deletes a single-use verification token addressed by its composite key.
 *
 * @param key - Identifier and token value
 * @returns Nothing
 */
async function deleteVerificationToken(key: VerificationTokenKey): Promise<void> {
  await prisma.verificationToken.delete({
    where: { identifier_token: key },
  });
}

export {
  createAccount,
  findAccount,
  findManyAccounts,
  updateAccount,
  deleteAccount,
  createSession,
  findSession,
  findManySessions,
  updateSession,
  deleteSession,
  createVerificationToken,
  findVerificationToken,
  findManyVerificationTokens,
  deleteVerificationToken,
};
