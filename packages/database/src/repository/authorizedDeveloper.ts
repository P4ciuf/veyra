import { AuthorizationRequest, Prisma } from "../client";
import { prisma } from "../setup";
import {
  AuthorizationRequestFilter,
  authorizationRequestSelect,
  CreateAuthorizationRequest,
  FullAuthorizationRequest,
  UpdateAuthorizationRequest,
} from "../types";

// Delegates are read inside each function: reading one resolves the lazy client,
// so a module-level alias would initialize the database at barrel import time.

/**
 * Submits a request to be authorized to publish bots.
 *
 * The Discord id is the unique key of the owning user and is translated into a
 * relation connect; the status is left to the schema default unless supplied.
 *
 * @param data - Applicant Discord id, GitHub account and optional review fields
 * @returns The request with a safe projection of its owner
 * @throws {Prisma.PrismaClientKnownRequestError} When no user has that Discord id
 */
async function createAuthorizationRequest(
  data: CreateAuthorizationRequest,
): Promise<FullAuthorizationRequest> {
  const { discordUserId, ...rest } = data;
  return await prisma.authorizationRequest.create({
    data: { ...rest, user: { connect: { discordId: discordUserId } } },
    select: authorizationRequestSelect,
  });
}

/**
 * Finds a request together with a safe projection of its owner.
 *
 * @param query - Prisma authorization-request filter
 * @param getOrThrow - Throw when no request matches instead of returning `null`
 * @returns The matching request with its owner, or `null` when none matches
 * @throws {Prisma.PrismaClientKnownRequestError} When `getOrThrow` is set and no row matches
 */
async function findAuthorizationRequest(
  query: AuthorizationRequestFilter,
  getOrThrow: true,
): Promise<FullAuthorizationRequest>;
async function findAuthorizationRequest(
  query: AuthorizationRequestFilter,
  getOrThrow?: false,
): Promise<FullAuthorizationRequest | null>;
async function findAuthorizationRequest(
  query: AuthorizationRequestFilter,
  getOrThrow = false,
): Promise<FullAuthorizationRequest | null> {
  const props = { where: query, select: authorizationRequestSelect };
  if (getOrThrow) return await prisma.authorizationRequest.findFirstOrThrow(props);
  return await prisma.authorizationRequest.findFirst(props);
}

/**
 * Lists requests matching a filter, without the owner relation.
 *
 * @param query - Prisma authorization-request filter
 * @returns Every matching request
 */
async function findManyAuthorizationRequests(
  query: AuthorizationRequestFilter,
): Promise<Array<AuthorizationRequest>> {
  return await prisma.authorizationRequest.findMany({ where: query });
}

/**
 * Applies a staff decision to a request.
 *
 * The applicant is not editable: ownership stays fixed at submission time.
 *
 * @param query - Unique locator of the request to update
 * @param data - Decision fields, all optional through Prisma's update input
 * @returns The updated request
 */
async function updateAuthorizationRequest(
  query: Prisma.AuthorizationRequestWhereUniqueInput,
  data: UpdateAuthorizationRequest,
): Promise<AuthorizationRequest> {
  return await prisma.authorizationRequest.update({ where: query, data });
}

/**
 * Deletes an authorization request.
 *
 * @param query - Unique locator of the request to delete
 * @returns Nothing
 */
async function deleteAuthorizationRequest(
  query: Prisma.AuthorizationRequestWhereUniqueInput,
): Promise<void> {
  await prisma.authorizationRequest.delete({ where: query });
}

export {
  createAuthorizationRequest,
  findAuthorizationRequest,
  findManyAuthorizationRequests,
  updateAuthorizationRequest,
  deleteAuthorizationRequest,
};
