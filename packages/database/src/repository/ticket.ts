import { Prisma, Ticket, TicketMessage } from "../client";
import { prisma } from "../setup";
import { CreateTicket, TotalTicket, UpdateTicket } from "../types";

// Delegates are read inside each function: reading one resolves the lazy client,
// so a module-level alias would initialize the database at barrel import time.

/**
 * Creates a support ticket.
 *
 * @param data - Channel id, user id, type, reason and status; `status` is required by `CreateTicket` even though the schema defaults it to PENDING
 * @returns The inserted ticket
 */
async function createTicket(data: CreateTicket): Promise<Ticket> {
  return await prisma.ticket.create({ data });
}

/**
 * Finds a ticket together with its messages.
 *
 * @param query - Prisma ticket filter
 * @param getOrThrow - Throw when no ticket matches instead of returning `null`
 * @returns The matching ticket with its messages, or `null` when none matches
 * @throws {Prisma.PrismaClientKnownRequestError} When `getOrThrow` is set and no row matches
 */
async function findTicket(query: Prisma.TicketWhereInput, getOrThrow: true): Promise<TotalTicket>;
async function findTicket(
  query: Prisma.TicketWhereInput,
  getOrThrow?: false,
): Promise<TotalTicket | null>;
async function findTicket(
  query: Prisma.TicketWhereInput,
  getOrThrow = false,
): Promise<TotalTicket | null> {
  const params = { where: query, include: { messages: true } };
  if (getOrThrow) return await prisma.ticket.findFirstOrThrow(params);
  return await prisma.ticket.findFirst(params);
}

/**
 * Lists the messages of every ticket matching a filter.
 *
 * @param ticketQuery - Prisma filter applied to the parent ticket relation
 * @returns Messages belonging to the matching tickets
 */
async function findTicketMessages(
  ticketQuery: Prisma.TicketWhereInput,
): Promise<Array<TicketMessage>> {
  return await prisma.ticketMessage.findMany({ where: { ticket: ticketQuery } });
}

/**
 * Updates the editable fields of a ticket.
 *
 * @param query - Unique locator of the ticket to update
 * @param data - Fields to change, all optional through Prisma's update input
 * @returns The updated ticket
 */
async function updateTicket(
  query: Prisma.TicketWhereUniqueInput,
  data: UpdateTicket,
): Promise<Ticket> {
  return await prisma.ticket.update({ where: query, data });
}

/**
 * Replaces the content of one ticket message.
 *
 * @param messageId - Primary key of the message
 * @param content - New message body
 * @returns The updated message
 */
async function updateTicketMessage(messageId: string, content: string): Promise<TicketMessage> {
  return prisma.ticketMessage.update({ where: { id: messageId }, data: { content } });
}

/**
 * Deletes a ticket.
 *
 * @param query - Unique locator of the ticket to delete
 * @returns Nothing
 */
async function deleteTicket(query: Prisma.TicketWhereUniqueInput): Promise<void> {
  await prisma.ticket.delete({ where: query });
}

/**
 * Deletes one ticket message.
 *
 * @param messageId - Primary key of the message
 * @returns Nothing
 */
async function deleteTicketMessage(messageId: string): Promise<void> {
  await prisma.ticketMessage.delete({ where: { id: messageId } });
}

export {
  createTicket,
  findTicket,
  findTicketMessages,
  updateTicket,
  updateTicketMessage,
  deleteTicket,
  deleteTicketMessage,
};
