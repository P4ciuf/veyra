import { Prisma } from "..";

/** Scalar attributes required to register a catalog category. */
type CreateBotCategory = Pick<Prisma.BotCategoryCreateInput, "name">;

/**
 * Attributes accepted when creating a catalog bot.
 *
 * `categoryName` is the unique key of an existing `BotCategory`; the relation
 * is connected by that key instead of by the category's primary key so callers
 * can use the same value they read from the catalog. The `version`/`filePath`
 * picks mirror the generated client in use; the current schema keeps release
 * data on `BotVersion`, so regenerating Prisma requires revisiting this type.
 */
type CreateBot = Pick<Prisma.BotCreateInput, "name" | "version" | "filePath"> & {
  categoryName: string;
};

/**
 * Attributes accepted when creating a new bot release.
 *
 * `botId` connects the release to its parent and `version` is unique per bot.
 * The `filePath`/`changelog` picks mirror the generated client in use; the
 * current schema names that column `repositoryUrl` and has no `changelog`, so
 * regenerating Prisma requires revisiting this type.
 */
type CreateBotVersion = Pick<Prisma.BotVersionCreateInput, "version" | "filePath" | "changelog"> & {
  botId: string;
};

/**
 * Editable fields of a catalog bot.
 *
 * Every field is optional through Prisma's update input; `category` accepts a
 * relation input when the bot has to move to another category. The
 * `version`/`filePath` picks mirror the generated client in use, while the
 * current schema keeps release data on `BotVersion`.
 */
type UpdateBot = Pick<Prisma.BotUpdateInput, "name" | "version" | "filePath" | "category">;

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
