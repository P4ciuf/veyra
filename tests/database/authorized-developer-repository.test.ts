/**
 * Tests for the developer-authorization repository.
 *
 * The lazy Prisma singleton is the only boundary and is replaced with a spy
 * delegate, so the tests pin the exact queries without a generated client or a
 * database. They also assert that the shared select never reads the applicant's
 * password hash.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

/** Delegate spies shared by the `vi.mock` factory and the assertions. */
const mocks = vi.hoisted(() => ({
  authorizationRequest: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findFirstOrThrow: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("../../packages/database/src/setup.js", () => ({
  prisma: { authorizationRequest: mocks.authorizationRequest },
}));

import { authorizationRequestSelect } from "../../packages/database/src/types/authorizedDeveloper.js";
import {
  createAuthorizationRequest,
  deleteAuthorizationRequest,
  findAuthorizationRequest,
  findManyAuthorizationRequests,
  updateAuthorizationRequest,
} from "../../packages/database/src/repository/authorizedDeveloper.js";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("authorization request writes", () => {
  it("connects the applicant by Discord id and selects only safe user fields", async () => {
    mocks.authorizationRequest.create.mockResolvedValue({ id: "req-1" });

    await createAuthorizationRequest({
      discordUserId: "discord-1",
      githubAccount: "octocat",
    });

    expect(mocks.authorizationRequest.create).toHaveBeenCalledWith({
      data: {
        githubAccount: "octocat",
        user: { connect: { discordId: "discord-1" } },
      },
      select: authorizationRequestSelect,
    });
    expect(authorizationRequestSelect.user.select).not.toHaveProperty("passwordHash");
  });

  it("forwards staff decisions to Prisma without changing the applicant", async () => {
    mocks.authorizationRequest.update.mockResolvedValue({ id: "req-1" });

    await updateAuthorizationRequest(
      { id: "req-1" },
      { status: "ACCEPTED", managedByDiscordUserId: "staff-1" },
    );

    expect(mocks.authorizationRequest.update).toHaveBeenCalledWith({
      where: { id: "req-1" },
      data: { status: "ACCEPTED", managedByDiscordUserId: "staff-1" },
    });
  });

  it("deletes a request by its primary key", async () => {
    mocks.authorizationRequest.delete.mockResolvedValue({ id: "req-1" });

    await expect(deleteAuthorizationRequest({ id: "req-1" })).resolves.toBeUndefined();
    expect(mocks.authorizationRequest.delete).toHaveBeenCalledWith({ where: { id: "req-1" } });
  });
});

describe("authorization request reads", () => {
  it("uses the safe select when finding a request", async () => {
    mocks.authorizationRequest.findFirst.mockResolvedValue({ id: "req-1" });

    await expect(findAuthorizationRequest({ status: "PENDING" })).resolves.toEqual({ id: "req-1" });
    expect(mocks.authorizationRequest.findFirst).toHaveBeenCalledWith({
      where: { status: "PENDING" },
      select: authorizationRequestSelect,
    });
    expect(mocks.authorizationRequest.findFirstOrThrow).not.toHaveBeenCalled();
  });

  it("throws through Prisma when the caller requires a request", async () => {
    mocks.authorizationRequest.findFirstOrThrow.mockRejectedValue(new Error("not found"));

    await expect(findAuthorizationRequest({ id: "missing" }, true)).rejects.toThrow("not found");
    expect(mocks.authorizationRequest.findFirst).not.toHaveBeenCalled();
  });

  it("returns null for a filter with no match", async () => {
    mocks.authorizationRequest.findFirst.mockResolvedValue(null);

    await expect(findAuthorizationRequest({ githubAccount: "missing" })).resolves.toBeNull();
  });

  it("forwards filters to the list helper", async () => {
    mocks.authorizationRequest.findMany.mockResolvedValue([]);

    await findManyAuthorizationRequests({ status: "REJECT" });

    expect(mocks.authorizationRequest.findMany).toHaveBeenCalledWith({
      where: { status: "REJECT" },
    });
  });
});
