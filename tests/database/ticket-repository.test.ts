/**
 * Tests for `packages/database/src/repository/ticket.ts`.
 *
 * Prisma delegates are replaced at the lazy-singleton boundary, so the tests
 * verify query shapes only: the messages included on reads, the parent-ticket
 * filter on `findTicketMessages`, the `getOrThrow` overload and every write/deletion
 * locator. No generated client or database is involved.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

/** Delegate spies shared by the `vi.mock` factory and the assertions. */
const mocks = vi.hoisted(() => ({
  ticket: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findFirstOrThrow: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  ticketMessage: {
    findMany: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("../../packages/database/src/setup.js", () => ({
  prisma: { ticket: mocks.ticket, ticketMessage: mocks.ticketMessage },
}));

import {
  createTicket,
  deleteTicket,
  deleteTicketMessage,
  findTicket,
  findTicketMessages,
  updateTicket,
  updateTicketMessage,
} from "../../packages/database/src/repository/ticket.js";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ticket writes", () => {
  it("forwards a new ticket to Prisma unchanged", async () => {
    mocks.ticket.create.mockResolvedValue({ id: "ticket-1" });
    const data = {
      discordChannelId: "channel-1",
      discordUserId: "user-1",
      type: "REPORT_BUG" as const,
      reason: "broken command",
      status: "PENDING" as const,
    };

    await expect(createTicket(data)).resolves.toEqual({ id: "ticket-1" });
    expect(mocks.ticket.create).toHaveBeenCalledWith({ data });
  });

  it("updates the editable fields by the unique ticket locator", async () => {
    mocks.ticket.update.mockResolvedValue({ id: "ticket-1", status: "CLOSED" });

    await updateTicket({ id: "ticket-1" }, { status: "CLOSED", closedAt: new Date("2026-01-01") });

    expect(mocks.ticket.update).toHaveBeenCalledWith({
      where: { id: "ticket-1" },
      data: { status: "CLOSED", closedAt: new Date("2026-01-01") },
    });
  });

  it("updates a single message by its id", async () => {
    mocks.ticketMessage.update.mockResolvedValue({ id: "message-1" });

    await expect(updateTicketMessage("message-1", "new content")).resolves.toEqual({
      id: "message-1",
    });
    expect(mocks.ticketMessage.update).toHaveBeenCalledWith({
      where: { id: "message-1" },
      data: { content: "new content" },
    });
  });
});

describe("ticket reads", () => {
  it("includes messages when finding one ticket", async () => {
    mocks.ticket.findFirst.mockResolvedValue({ id: "ticket-1" });

    await expect(findTicket({ id: "ticket-1" })).resolves.toEqual({ id: "ticket-1" });
    expect(mocks.ticket.findFirst).toHaveBeenCalledWith({
      where: { id: "ticket-1" },
      include: { messages: true },
    });
    expect(mocks.ticket.findFirstOrThrow).not.toHaveBeenCalled();
  });

  it("returns null when no ticket matches", async () => {
    mocks.ticket.findFirst.mockResolvedValue(null);

    await expect(findTicket({ discordChannelId: "missing" })).resolves.toBeNull();
  });

  it("uses findFirstOrThrow when the caller requires a ticket", async () => {
    mocks.ticket.findFirstOrThrow.mockRejectedValue(new Error("Ticket not found"));

    await expect(findTicket({ id: "missing" }, true)).rejects.toThrow("Ticket not found");
    expect(mocks.ticket.findFirst).not.toHaveBeenCalled();
  });

  it("filters messages through their parent ticket relation", async () => {
    mocks.ticketMessage.findMany.mockResolvedValue([]);

    await expect(findTicketMessages({ status: "PROGRESS" })).resolves.toEqual([]);
    expect(mocks.ticketMessage.findMany).toHaveBeenCalledWith({
      where: { ticket: { status: "PROGRESS" } },
    });
  });
});

describe("ticket deletes", () => {
  it("deletes a ticket by its unique locator", async () => {
    mocks.ticket.delete.mockResolvedValue({ id: "ticket-1" });

    await expect(deleteTicket({ id: "ticket-1" })).resolves.toBeUndefined();
    expect(mocks.ticket.delete).toHaveBeenCalledWith({ where: { id: "ticket-1" } });
  });

  it("deletes one message by its id", async () => {
    mocks.ticketMessage.delete.mockResolvedValue({ id: "message-1" });

    await expect(deleteTicketMessage("message-1")).resolves.toBeUndefined();
    expect(mocks.ticketMessage.delete).toHaveBeenCalledWith({ where: { id: "message-1" } });
  });
});
