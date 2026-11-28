/**
 * Tests for `packages/database/src/repository/index.ts`, the repository barrel.
 *
 * The barrel has no logic of its own: its contract is that every repository
 * module is forwarded by identity. Prisma and Argon2 are external boundaries and
 * are mocked so importing all repositories needs neither a generated client nor
 * a native binding.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("../../packages/database/src/setup.js", () => ({ prisma: {} }));

vi.mock("../../packages/database/src/hash.js", () => ({
  createHash: vi.fn(),
  verifyHash: vi.fn(),
}));

import * as auth from "../../packages/database/src/repository/auth.js";
import * as authorizedDeveloper from "../../packages/database/src/repository/authorizedDeveloper.js";
import * as bots from "../../packages/database/src/repository/bots.js";
import * as distribution from "../../packages/database/src/repository/distribution.js";
import * as repository from "../../packages/database/src/repository/index.js";
import * as privateTest from "../../packages/database/src/repository/privateTest.js";
import * as reviews from "../../packages/database/src/repository/reviews.js";
import * as ticket from "../../packages/database/src/repository/ticket.js";
import * as user from "../../packages/database/src/repository/user.js";
import * as warn from "../../packages/database/src/repository/warn.js";

/** One representative helper per repository module, keyed by its barrel export. */
const forwarded = [
  ["createUser", user.createUser],
  ["findUser", user.findUser],
  ["updateUser", user.updateUser],
  ["createWarn", warn.createWarn],
  ["deleteWarn", warn.deleteWarn],
  ["createTicket", ticket.createTicket],
  ["findTicketMessages", ticket.findTicketMessages],
  ["deleteTicketMessage", ticket.deleteTicketMessage],
  ["createReview", reviews.createReview],
  ["findReviews", reviews.findReviews],
  ["deleteReview", reviews.deleteReview],
  ["createPrivateTestCategory", privateTest.createPrivateTestCategory],
  ["findPrivateTestChannel", privateTest.findPrivateTestChannel],
  ["deletePrivateTestCategory", privateTest.deletePrivateTestCategory],
  ["createDistribution", distribution.createDistribution],
  ["findDistribution", distribution.findDistribution],
  ["deleteDistribution", distribution.deleteDistribution],
  ["createBot", bots.createBot],
  ["findBot", bots.findBot],
  ["deleteBotVersion", bots.deleteBotVersion],
  ["createAuthorizationRequest", authorizedDeveloper.createAuthorizationRequest],
  ["findAuthorizationRequest", authorizedDeveloper.findAuthorizationRequest],
  ["createAccount", auth.createAccount],
  ["findSession", auth.findSession],
  ["deleteVerificationToken", auth.deleteVerificationToken],
] as const;

describe("repository barrel", () => {
  it.each(forwarded)("re-exports %s by identity", (name, helper) => {
    expect(repository[name]).toBe(helper);
  });
});
