import { Prisma } from "../client";

/** Input for a private-test category: its Discord id and its owner's Discord id. */
type CreatePrivateTestCategory = Pick<
  Prisma.PrivateTestCategoryCreateInput,
  "discordId" | "ownerDiscordId"
>;

/** Input for a private-test channel: its Discord id plus the unique Discord id of the category to connect. */
type CreatePrivateTestChannel = Pick<Prisma.PrivateTestChannelCreateInput, "discordId"> & {
  categoryDiscordId: string;
};

/** A private-test category with its `channels` relation included. */
type FullPrivateTestCategory = Prisma.PrivateTestCategoryGetPayload<{
  include: { channels: true };
}>;

export type { CreatePrivateTestCategory, CreatePrivateTestChannel, FullPrivateTestCategory };
