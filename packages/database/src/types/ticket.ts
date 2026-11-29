import { Prisma, Ticket } from "../client";

/**
 * Input for `createTicket`: Discord channel id, user id, type, reason and status.
 * `status` is required here even though the schema defaults it to PENDING.
 */
type CreateTicket = Pick<
  Ticket,
  "discordChannelId" | "discordUserId" | "type" | "reason" | "status"
>;

/** A ticket with its `messages` relation included. */
type TotalTicket = Prisma.TicketGetPayload<{
  include: {
    messages: true;
  };
}>;

/** Editable ticket fields (`status`, `type`, `closedAt`), all optional through Prisma's update input. */
type UpdateTicket = Pick<Prisma.TicketUpdateInput, "status" | "type" | "closedAt">;

export type { CreateTicket, TotalTicket, UpdateTicket };
