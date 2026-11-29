import { Prisma } from "../client";

/** Scalar attributes required to register a catalog category. */
type CreateBotCategory = Pick<Prisma.BotCategoryCreateInput, "name">;

/**
 * Attributes accepted when creating a catalog bot.
 *
 * `categoryName` is the unique key of an existing `BotCategory`; the relation
 * is connected by that key instead of by the category's primary key so callers
 * can use the same value they read from the catalog. Release data lives on
 * `BotVersion`, so it is supplied through {@link CreateBotVersion} instead.
 */
type CreateBot = Pick<Prisma.BotCreateInput, "name"> & {
  categoryName: string;
};

/**
 * Attributes accepted when creating a new bot release.
 *
 * `botId` connects the release to its parent and `version` is unique per bot;
 * `repositoryUrl` is the bot's public source repository. Releases are
 * immutable, so a correction is published as a new version.
 */
type CreateBotVersion = Pick<Prisma.BotVersionCreateInput, "version" | "repositoryUrl"> & {
  botId: string;
};

/**
 * Editable fields of a catalog bot.
 *
 * Every field is optional through Prisma's update input; `category` accepts a
 * relation input when the bot has to move to another category. Release data is
 * immutable and belongs to `BotVersion`, so it cannot be changed here.
 */
type UpdateBot = Pick<Prisma.BotUpdateInput, "name" | "category">;

/** Prisma filter accepted by the bot finders. */
type BotFilter = Prisma.BotWhereInput;

/** Prisma filter accepted by the category finders. */
type BotCategoryFilter = Prisma.BotCategoryWhereInput;

/** Prisma filter accepted by the bot-version finders. */
type BotVersionFilter = Prisma.BotVersionWhereInput;

/** A bot with its category and its complete version history. */
type FullBot = Prisma.BotGetPayload<{ include: { category: true; versions: true } }>;

/** A category with every bot grouped under it. */
type FullBotCategory = Prisma.BotCategoryGetPayload<{ include: { Bots: true } }>;

/** A release with its parent bot and the packages generated from it. */
type FullBotVersion = Prisma.BotVersionGetPayload<{
  include: { bot: true; distributions: true };
}>;

export type {
  CreateBot,
  CreateBotCategory,
  CreateBotVersion,
  UpdateBot,
  BotFilter,
  BotCategoryFilter,
  BotVersionFilter,
  FullBot,
  FullBotCategory,
  FullBotVersion,
};
